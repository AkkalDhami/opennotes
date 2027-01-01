import { NextRequest, NextResponse } from "next/server"
import { and, eq, ne, or } from "drizzle-orm"

import { db, notes } from "@/db"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { resolveNoteFileUrl } from "@/lib/notes/file-url"

export async function GET(
  _request: NextRequest,
  { params }: RouteContext<"/api/notes/[id]/preview">
) {
  const user = await getCurrentUser()
  const { id } = await params
  const noteVisibility =
    user?.role === "ADMIN"
      ? undefined
      : user
        ? or(
            eq(notes.status, "PUBLISHED"),
            and(eq(notes.contributorId, user.id), ne(notes.status, "REMOVED"))
          )
        : eq(notes.status, "PUBLISHED")

  const [note] = await db
    .select({
      id: notes.id,
      slug: notes.slug,
      fileKey: notes.fileKey,
    })
    .from(notes)
    .where(and(eq(notes.id, id), noteVisibility))
    .limit(1)

  if (!note) {
    return NextResponse.json(
      { success: false, message: "Note not found." },
      { status: 404 }
    )
  }

  try {
    const fileUrl = await resolveNoteFileUrl(note.fileKey)

    if (!fileUrl) {
      throw new Error("Unable to resolve note file URL.")
    }

    const response = await fetch(fileUrl, {
      headers: { Accept: "application/pdf" },
    })

    if (!response.ok || !response.body) {
      throw new Error("Unable to fetch note file.")
    }

    return new NextResponse(response.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${note.slug}.pdf"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    console.error("[GET /api/notes/[id]/preview]", error)

    return NextResponse.json(
      { success: false, message: "Unable to load the note preview." },
      { status: 502 }
    )
  }
}
