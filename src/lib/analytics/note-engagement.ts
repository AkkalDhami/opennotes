import { and, eq, sql } from "drizzle-orm"

import redis from "@/configs/redis"
import { CONTRIBUTOR_SCORE } from "@/constants/badge.constants"
import { db, contributorScoreEvents, notes } from "@/db"

export interface NoteEngagementResult {
  slug: string
  contributorId: string
  isNewEvent: boolean
}

const DEDUPLICATION_WINDOW_SECONDS = 60 * 60 * 24

type EngagementType = "view" | "download"

export interface NoteEngagementOptions {
  source?: "note" | "collection_zip"
}

async function recordNoteEngagement(
  noteId: string,
  visitorHash: string,
  type: EngagementType,
  options: NoteEngagementOptions = {}
): Promise<NoteEngagementResult | null> {
  const [note] = await db
    .select({ slug: notes.slug, contributorId: notes.contributorId })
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
    return {
      slug: note.slug,
      contributorId: note.contributorId,
      isNewEvent: false,
    }
  }

  let updatedNotes: { slug: string; contributorId: string }[]

  try {
    updatedNotes = await db.transaction(async (tx) => {
      const updated =
        type === "view"
          ? await tx
              .update(notes)
              .set({ viewCount: sql`${notes.viewCount} + 1` })
              .where(and(eq(notes.id, noteId), eq(notes.status, "PUBLISHED")))
              .returning({
                slug: notes.slug,
                contributorId: notes.contributorId,
              })
          : await tx
              .update(notes)
              .set({ downloadCount: sql`${notes.downloadCount} + 1` })
              .where(and(eq(notes.id, noteId), eq(notes.status, "PUBLISHED")))
              .returning({
                slug: notes.slug,
                contributorId: notes.contributorId,
              })

      const updatedNote = updated[0]
      if (!updatedNote) return updated

      await tx.insert(contributorScoreEvents).values({
        userId: updatedNote.contributorId,
        noteId,
        type: type === "view" ? "NOTE_VIEWED" : "NOTE_DOWNLOADED",
        points:
          type === "view" ? CONTRIBUTOR_SCORE.VIEW : CONTRIBUTOR_SCORE.DOWNLOAD,
        metadata: { source: options.source ?? "note" },
      })

      return updated
    })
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

  return {
    slug: updatedNote.slug,
    contributorId: updatedNote.contributorId,
    isNewEvent: true,
  }
}

export async function recordNoteView(
  noteId: string,
  viewerHash: string,
  options?: NoteEngagementOptions
): Promise<NoteEngagementResult | null> {
  return recordNoteEngagement(noteId, viewerHash, "view", options)
}

export async function recordNoteDownload(
  noteId: string,
  downloaderHash: string,
  options?: NoteEngagementOptions
): Promise<NoteEngagementResult | null> {
  return recordNoteEngagement(noteId, downloaderHash, "download", options)
}
