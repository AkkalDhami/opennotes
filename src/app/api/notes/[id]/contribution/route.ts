import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"

import { db, NOTE_STATUS, notes, type NoteStatus } from "@/db"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { ContributionFieldsSchema } from "@/validations/contribution"
import { and, eq } from "drizzle-orm"
import {
  lockNoteForStorageTransitionTx,
  StorageLimitError,
} from "@/lib/user/storage"

export const EDITABLE_NOTE_STATUSES: readonly NoteStatus[] = NOTE_STATUS.filter(
  (status) => status !== "REMOVED"
)

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext<"/api/notes/[id]/contribution">
) {
  const user = await getCurrentUser()

  if (!user) {
    return NextResponse.json(
      { success: false, message: "You must be signed in to edit a note." },
      { status: 401 }
    )
  }

  const { id } = await params
  const isAdmin = user.role === "ADMIN"

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid submission." },
      { status: 400 }
    )
  }

  const isAdminEdit = isAdmin && formData.get("editMode") === "admin"

  const parsed = ContributionFieldsSchema.safeParse({
    title: formData.get("title") || undefined,
    description: formData.get("description") || undefined,
    subject: formData.get("subject") || undefined,
    category: formData.get("category") || undefined,
    educationLevel: formData.get("educationLevel") || undefined,
    course: formData.get("course") || undefined,
    grade: formData.get("grade") || undefined,
    topic: formData.get("topic") || undefined,
    academicYear: formData.get("academicYear") || undefined,
    tags: formData.get("tags") || undefined,
    sourceType: formData.get("sourceType") || undefined,
    originalAuthor: formData.get("originalAuthor") || undefined,
    sourceUrl: formData.get("sourceUrl") || undefined,
    shareConfirmation: formData.get("shareConfirmation") === "true",
  })

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "Please check the form for errors." },
      { status: 400 }
    )
  }

  const fields = parsed.data
  const isDraft = formData.get("status") === "DRAFT"
  const updateData: Partial<typeof notes.$inferInsert> = {
    title: fields.title,
    description: fields.description || null,
    subject: fields.subject,
    category: fields.category,
    educationLevel: fields.educationLevel,
    course: fields.course,
    grade: fields.grade,
    topic: fields.topic || null,
    academicYear: fields.academicYear || null,
    tags:
      fields.tags
        ?.split(",")
        .map((tag) => tag.trim())
        .filter(Boolean) ?? [],
    sourceType: fields.sourceType,
    originalAuthor: fields.originalAuthor || null,
    sourceUrl: fields.sourceUrl || null,
  }

  if (!isAdminEdit) {
    updateData.rejectionReason = null
    updateData.status = isDraft ? "DRAFT" : "PENDING_REVIEW"
  }

  let updatedNote: { id: string; slug: string; status: NoteStatus } | undefined

  try {
    if (isAdminEdit) {
      const result = await db
        .update(notes)
        .set(updateData)
        .where(eq(notes.id, id))
        .returning({ id: notes.id, slug: notes.slug, status: notes.status })
      updatedNote = result[0]
    } else {
      updatedNote = await db.transaction(async (tx) => {
        const nextStatus: NoteStatus = isDraft ? "DRAFT" : "PENDING_REVIEW"
        const currentNote = await lockNoteForStorageTransitionTx(
          tx,
          id,
          nextStatus
        )

        if (
          !currentNote ||
          currentNote.contributorId !== user.id ||
          !EDITABLE_NOTE_STATUSES.includes(currentNote.status)
        ) {
          return undefined
        }

        const [updated] = await tx
          .update(notes)
          .set(updateData)
          .where(
            and(
              eq(notes.id, id),
              eq(notes.contributorId, user.id),
              eq(notes.status, currentNote.status)
            )
          )
          .returning({ id: notes.id, slug: notes.slug, status: notes.status })

        return updated
      })
    }
  } catch (error) {
    if (error instanceof StorageLimitError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 507 }
      )
    }

    throw error
  }

  if (!updatedNote) {
    return NextResponse.json(
      {
        success: false,
        message:
          "This note is unavailable for editing, or you do not have permission to edit it.",
      },
      { status: 400 }
    )
  }

  revalidatePath("/profile", "layout")
  revalidatePath("/profile/contributions")
  revalidatePath("/profile/notes")
  revalidatePath(`/profile/contributions/${id}`)
  revalidatePath("/admin/contributions")
  revalidatePath("/admin/notes")
  revalidatePath("/notes")
  revalidatePath(`/notes/${updatedNote.slug}`)

  return NextResponse.json({
    success: true,
    message: isAdminEdit
      ? "Note updated successfully."
      : isDraft
        ? "Draft saved successfully."
        : "Your note has been updated and submitted for review.",
    data: updatedNote,
  })
}
