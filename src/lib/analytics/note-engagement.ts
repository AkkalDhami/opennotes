import { and, eq, sql } from "drizzle-orm"

import { db, downloads, notes, views } from "@/db"

export interface NoteEngagementResult {
  slug: string
  isNewEvent: boolean
}

export async function recordNoteView(
  noteId: string,
  viewerHash: string
): Promise<NoteEngagementResult | null> {
  return db.transaction(async (tx) => {
    const [note] = await tx
      .select({ slug: notes.slug })
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.status, "PUBLISHED")))
      .limit(1)
      .for("update")

    if (!note) return null

    const [view] = await tx
      .insert(views)
      .values({ noteId, viewerHash })
      .onConflictDoNothing()
      .returning({ id: views.id })

    if (!view) return { slug: note.slug, isNewEvent: false }

    await tx
      .update(notes)
      .set({ viewCount: sql`${notes.viewCount} + 1` })
      .where(eq(notes.id, noteId))

    return { slug: note.slug, isNewEvent: true }
  })
}

export async function recordNoteDownload(
  noteId: string,
  downloaderHash: string
): Promise<NoteEngagementResult | null> {
  return db.transaction(async (tx) => {
    const [note] = await tx
      .select({ slug: notes.slug })
      .from(notes)
      .where(and(eq(notes.id, noteId), eq(notes.status, "PUBLISHED")))
      .limit(1)
      .for("update")

    if (!note) return null

    const [download] = await tx
      .insert(downloads)
      .values({ noteId, downloaderHash })
      .onConflictDoNothing()
      .returning({ id: downloads.id })

    if (!download) return { slug: note.slug, isNewEvent: false }

    await tx
      .update(notes)
      .set({ downloadCount: sql`${notes.downloadCount} + 1` })
      .where(eq(notes.id, noteId))

    return { slug: note.slug, isNewEvent: true }
  })
}
