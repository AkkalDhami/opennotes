import { and, eq, sql } from "drizzle-orm"

import redis from "@/configs/redis"
import { db, notes } from "@/db"

export interface NoteEngagementResult {
  slug: string
  isNewEvent: boolean
}

const DEDUPLICATION_WINDOW_SECONDS = 60 * 60 * 24

type EngagementType = "view" | "download"

async function recordNoteEngagement(
  noteId: string,
  visitorHash: string,
  type: EngagementType
): Promise<NoteEngagementResult | null> {
  const [note] = await db
    .select({ slug: notes.slug })
    .from(notes)
    .where(and(eq(notes.id, noteId), eq(notes.status, "PUBLISHED")))
    .limit(1)

  if (!note) return null

  const deduplicationKey = `note-engagement:${type}:24h:${noteId}:${visitorHash}`
  const claimed = await redis.set(deduplicationKey, "1", {
    nx: true,
    ex: DEDUPLICATION_WINDOW_SECONDS,
  })

  if (claimed !== "OK") {
    return { slug: note.slug, isNewEvent: false }
  }

  let updatedNotes: { slug: string }[]

  try {
    updatedNotes =
      type === "view"
        ? await db
            .update(notes)
            .set({ viewCount: sql`${notes.viewCount} + 1` })
            .where(and(eq(notes.id, noteId), eq(notes.status, "PUBLISHED")))
            .returning({ slug: notes.slug })
        : await db
            .update(notes)
            .set({ downloadCount: sql`${notes.downloadCount} + 1` })
            .where(and(eq(notes.id, noteId), eq(notes.status, "PUBLISHED")))
            .returning({ slug: notes.slug })
  } catch (error) {
    try {
      await redis.del(deduplicationKey)
    } catch (cleanupError) {
      console.error(
        "Failed to clear note engagement deduplication key:",
        cleanupError
      )
    }

    throw error
  }

  const updatedNote = updatedNotes[0]

  if (!updatedNote) {
    await redis.del(deduplicationKey)
    return null
  }

  return { slug: updatedNote.slug, isNewEvent: true }
}

export async function recordNoteView(
  noteId: string,
  viewerHash: string
): Promise<NoteEngagementResult | null> {
  return recordNoteEngagement(noteId, viewerHash, "view")
}

export async function recordNoteDownload(
  noteId: string,
  downloaderHash: string
): Promise<NoteEngagementResult | null> {
  return recordNoteEngagement(noteId, downloaderHash, "download")
}
