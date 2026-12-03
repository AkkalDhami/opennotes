import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { db, notes } from "@/db"
import { eq } from "drizzle-orm"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      )
    }

    const { id } = await params

    const note = await db
      .select({
        id: notes.id,
        processingStatus: notes.processingStatus,
        pageCount: notes.pageCount,
        status: notes.status,
        contributorId: notes.contributorId,
      })
      .from(notes)
      .where(eq(notes.id, id))
      .limit(1)

    if (note.length === 0) {
      return NextResponse.json(
        { success: false, message: "Note not found" },
        { status: 404 }
      )
    }

    if (note[0].contributorId !== user.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        processingStatus: note[0].processingStatus,
        pageCount: note[0].pageCount,
        status: note[0].status,
      },
    })
  } catch (error) {
    console.error("[GET /api/notes/[id]/processing-status] Error:", error)
    return NextResponse.json(
      { success: false, message: "Failed to check processing status" },
      { status: 500 }
    )
  }
}