import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"

import { getCurrentUser } from "@/lib/auth/get-current-user"
import { UpdateNoteSchema } from "@/validations/note"
import { db, notes } from "@/db"
import { eq } from "drizzle-orm"
import {
  lockNoteForStorageTransitionTx,
  StorageLimitError,
} from "@/lib/user/storage"

export async function PATCH(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{ id: string }>
  }
) {
  try {
    /*
     * Authenticate
     */
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized.",
        },
        { status: 401 }
      )
    }

    /*
     * Authorization
     *
     * Never trust a role sent from the client.
     */
    if (user.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "You do not have permission to update notes.",
        },
        { status: 403 }
      )
    }

    const { id } = await params

    /*
     * Parse JSON
     */
    let body: unknown

    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body.",
        },
        { status: 400 }
      )
    }

    /*
     * Validate
     */
    const parsed = UpdateNoteSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check the form for errors.",
        },
        { status: 400 }
      )
    }

    const data = parsed.data

    /*
     * Build update object.
     *
     * Do NOT allow the client to update:
     * - contributorId
     * - fileKey
     * - fileHash
     * - fileSizeBytes
     * - pageCount
     * - processingStatus
     * - downloadCount
     * - createdAt
     */
    const updateData: Partial<typeof notes.$inferInsert> = {
      title: data.title,
      description: data.description || null,
      subject: data.subject,
      category: data.category,
      educationLevel: data.educationLevel,
      course: data.course || "Unknown",
      grade: data.grade,
      topic: data.topic || null,
      academicYear: data.academicYear || null,
      tags: data.tags,
      status: data.status,
      rejectionReason:
        data.status === "REJECTED" ? data.rejectionReason || null : null,
    }

    const updatedNote = await db.transaction(async (tx) => {
      const currentNote = await lockNoteForStorageTransitionTx(
        tx,
        id,
        data.status
      )

      if (!currentNote) return undefined

      const [updated] = await tx
        .update(notes)
        .set({
          ...updateData,
          ...(data.status === "PUBLISHED" && currentNote.status !== "PUBLISHED"
            ? { publishedAt: new Date() }
            : {}),
        })
        .where(eq(notes.id, id))
        .returning()

      return updated
    })

    if (!updatedNote) {
      return NextResponse.json(
        {
          success: false,
          message: "Note not found.",
        },
        { status: 404 }
      )
    }

    revalidatePath("/profile", "layout")
    revalidatePath("/admin/notes")
    revalidatePath(`/notes/${updatedNote.slug}`)

    return NextResponse.json({
      success: true,
      message: "Note updated successfully.",
      data: updatedNote,
    })
  } catch (error) {
    if (error instanceof StorageLimitError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 507 }
      )
    }

    console.error("[PATCH /api/notes/[id]]", error)

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update note.",
      },
      { status: 500 }
    )
  }
}
