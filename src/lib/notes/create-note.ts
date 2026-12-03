import { and, eq, ne } from "drizzle-orm"
import { z } from "zod"

import {
  cleanupOrphanedNoteFile,
  uploadNotePdf,
} from "@/services/imagekit.service"

import { ContributionFieldsSchema } from "@/validations/contribution"
import { generateUniqueSlug } from "@/utils/slug"
import { db, NewNoteType, notes } from "@/db"

// import { USER_STORAGE_LIMIT_BYTES } from "@/constants/notes.constants"

import {
  assertStorageLimitTx,
  lockUserStorage,
  StorageLimitError,
} from "@/lib/user/storage"

import { validateUploadedPdfFast } from "../pdf-validation"
import { inngest } from "@/lib/inngest/client"

export type CreateNoteErrorCode =
  | "VALIDATION_ERROR"
  | "INVALID_FILE"
  | "DUPLICATE_FILE"
  | "STORAGE_LIMIT_EXCEEDED"
  | "UPLOAD_FAILED"
  | "DATABASE_ERROR"
  | "CONFLICT_SLUG"

export class CreateNoteError extends Error {
  constructor(
    public readonly code: CreateNoteErrorCode,
    message: string,
    public readonly existingNoteSlug?: string
  ) {
    super(message)
    this.name = "CreateNoteError"
  }
}

interface CreateNoteInput {
  contributorId: string
  formData: FormData
}

interface CreateNoteResult {
  id: string
  status: "DRAFT" | "PENDING_REVIEW"
}

const USER_FACING_MESSAGES: Record<CreateNoteErrorCode, string> = {
  VALIDATION_ERROR: "Please check the form for errors and try again.",
  INVALID_FILE: "Please upload a valid PDF file.",
  DUPLICATE_FILE: "This PDF has already been submitted.",
  STORAGE_LIMIT_EXCEEDED:
    "Your private storage is full. Public PDFs count when filed in a private collection.",
  CONFLICT_SLUG: "This title has already been submitted.",
  UPLOAD_FAILED: "We couldn't upload your PDF. Please try again.",
  DATABASE_ERROR: "Your note could not be submitted. Please try again.",
}

export const getUserFacingMessage = (code: CreateNoteErrorCode, existingNoteSlug?: string): string => {
  const baseMessage = USER_FACING_MESSAGES[code]

  if (code === "DUPLICATE_FILE" && existingNoteSlug) {
    return `${baseMessage} You can view the existing note at /notes/${existingNoteSlug}`
  }

  return baseMessage
}

const getStringField = (
  formData: FormData,
  key: string
): string | undefined => {
  const value = formData.get(key)

  return typeof value === "string" && value.trim() ? value.trim() : undefined
}

export const createNoteFromFormData = async ({
  contributorId,
  formData,
}: CreateNoteInput): Promise<CreateNoteResult> => {
  // 1. Determine status server-side.
  // Do not blindly trust the submitted status.
  const requestedStatus = getStringField(formData, "status")

  if (
    requestedStatus &&
    requestedStatus !== "DRAFT" &&
    requestedStatus !== "PENDING_REVIEW"
  ) {
    throw new CreateNoteError(
      "VALIDATION_ERROR",
      getUserFacingMessage("VALIDATION_ERROR")
    )
  }

  const isDraft = requestedStatus === "DRAFT"

  // 2. Validate metadata.
  const rawFields = {
    title: getStringField(formData, "title"),
    description: getStringField(formData, "description"),
    subject: getStringField(formData, "subject"),
    category: getStringField(formData, "category"),
    educationLevel: getStringField(formData, "educationLevel"),
    course: getStringField(formData, "course"),
    grade: getStringField(formData, "grade"),
    topic: getStringField(formData, "topic"),
    academicYear: getStringField(formData, "academicYear"),
    tags: getStringField(formData, "tags"),
    sourceType: getStringField(formData, "sourceType") ?? "ORIGINAL",
    originalAuthor: getStringField(formData, "originalAuthor"),
    sourceUrl: getStringField(formData, "sourceUrl"),
    shareConfirmation: formData.get("shareConfirmation") === "true",
  }

  const parsedFields = ContributionFieldsSchema.safeParse(rawFields)

  if (!parsedFields.success) {
    console.error(
      "[create-note] Metadata validation failed:",
      z.treeifyError(parsedFields.error)
    )

    throw new CreateNoteError(
      "VALIDATION_ERROR",
      getUserFacingMessage("VALIDATION_ERROR")
    )
  }

  const fields = parsedFields.data

  // 3. Validate the actual uploaded PDF (fast validation - signature + hash only).
  const fileEntry = formData.get("file")
  const file = fileEntry instanceof File ? fileEntry : null

  const fileValidation = await validateUploadedPdfFast(file)

  if (!fileValidation.success) {
    console.warn(
      "[create-note] PDF validation failed:",
      fileValidation.error.code
    )

    throw new CreateNoteError(
      "INVALID_FILE",
      getUserFacingMessage("INVALID_FILE")
    )
  }

  const {
    buffer,
    size: fileSizeBytes,
    sha256: fileHash,
    pageCount,
  } = fileValidation.data

  // 4. Check for duplicate files.
  // A database-level uniqueness constraint is still required
  // to protect against concurrent submissions.
  const existingFile = await db
    .select({ id: notes.id, slug: notes.slug })
    .from(notes)
    .where(and(eq(notes.fileHash, fileHash), ne(notes.status, "REMOVED")))
    .limit(1)

  if (existingFile.length > 0) {
    throw new CreateNoteError(
      "DUPLICATE_FILE",
      getUserFacingMessage("DUPLICATE_FILE", existingFile[0].slug),
      existingFile[0].slug
    )
  }

  // 5. Generate a unique slug.
  const slug = await generateUniqueSlug(fields.title, async (candidate) => {
    const rows = await db
      .select({ id: notes.id })
      .from(notes)
      .where(eq(notes.slug, candidate))
      .limit(1)

    return rows.length > 0
  })

  // 6. Upload to storage.
  // IMPORTANT: This must use private/quarantine storage.
  let uploaded: Awaited<ReturnType<typeof uploadNotePdf>>

  try {
    uploaded = await uploadNotePdf(buffer, {
      userId: contributorId,
      title: fields.title,
    })
  } catch (error) {
    console.error("[create-note] Storage upload failed:", error)

    throw new CreateNoteError(
      "UPLOAD_FAILED",
      getUserFacingMessage("UPLOAD_FAILED")
    )
  }

  try {
    // 7. Insert the note and enforce storage limits atomically.
    const result = await db.transaction(async (tx) => {
      await lockUserStorage(tx, contributorId)

      await assertStorageLimitTx(tx, contributorId, fileSizeBytes)

      const newNote: NewNoteType = {
        slug,
        title: fields.title,
        description: fields.description || null,

        contributorId,

        subject: fields.subject,
        category: fields.category,
        educationLevel: fields.educationLevel,
        course: fields.course,
        grade: fields.grade,

        topic: fields.topic || null,
        academicYear: fields.academicYear || null,

        fileKey: uploaded.fileId,
        fileHash,
        fileSizeBytes,
        pageCount,

        processingStatus: "PROCESSING",
        status: isDraft ? "DRAFT" : "PENDING_REVIEW",

        sourceType: fields.sourceType,
        originalAuthor: fields.originalAuthor || null,
        sourceUrl: fields.sourceUrl || null,

        downloadCount: 0,

        tags: fields.tags
          ? fields.tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
          : [],
      }

      const [row] = await tx.insert(notes).values(newNote).returning({
        id: notes.id,
        status: notes.status,
      })

      if (!row) {
        throw new Error("Note insert returned no row")
      }

      await inngest.send({
        name: "pdf/process",
        data: { noteId: row.id, fileKey: uploaded.fileId },
      })

      return {
        id: row.id,
        status: row.status as "DRAFT" | "PENDING_REVIEW",
      }
    })

    return result
  } catch (error) {
    // 8. Compensate for the storage upload if DB insertion fails.
    try {
      await cleanupOrphanedNoteFile(uploaded.fileId)
    } catch (cleanupError) {
      // Alert/monitor this: the uploaded object may now be orphaned.
      console.error(
        "[create-note] Failed to clean up orphaned file:",
        cleanupError
      )
    }

    if (error instanceof StorageLimitError) {
      throw new CreateNoteError(
        "STORAGE_LIMIT_EXCEEDED",
        getUserFacingMessage("STORAGE_LIMIT_EXCEEDED")
      )
    }

    // Do not expose internal database errors.
    console.error("[create-note] Database transaction failed:", error)

    throw new CreateNoteError(
      "DATABASE_ERROR",
      getUserFacingMessage("DATABASE_ERROR")
    )
  }
}
