import { cache } from "react"
import { desc, eq, isNotNull } from "drizzle-orm"

import { db } from "@/db"
import { notes } from "@/db"
import { reports } from "@/db"
import { users } from "@/db"
import { loginEvents } from "@/db"
export type ActivityEvent =
  | {
      type: "USER_JOINED"
      id: string
      actor: string
      userId: string
      username: string
      timestamp: Date
    }
  | {
      type: "USER_SIGNED_IN"
      id: string
      actor: string
      userId: string
      username: string
      provider: string
      device: string
      deviceDetail: string
      location: string | null
      timestamp: Date
    }
  | {
      type: "NOTE_SUBMITTED"
      id: string
      actor: string
      userId: string
      username: string
      noteId: string
      noteTitle: string
      timestamp: Date
    }
  | {
      type: "NOTE_PUBLISHED"
      id: string
      actor: string
      userId: string
      username: string
      noteId: string
      noteTitle: string
      timestamp: Date
    }
  | {
      type: "NOTE_REJECTED"
      id: string
      actor: string
      userId: string
      username: string
      noteId: string
      noteTitle: string
      timestamp: Date
    }
  | {
      type: "NOTE_REMOVED"
      id: string
      actor: string
      userId: string
      username: string
      noteId: string
      noteTitle: string
      timestamp: Date
    }
  | {
      type: "REPORT_SUBMITTED"
      id: string
      actor: string | null
      userId: string | null
      username: string | null
      noteId: string
      noteTitle: string
      timestamp: Date
    }

/**
 * The feed combines timestamped domain rows with durable login events. Note
 * status timestamps remain a best-effort proxy for moderation activity.
 *
 * Note: "note submitted" uses `createdAt` as a best-effort proxy for
 * submission time. If notes can sit in DRAFT for a long time before being
 * submitted for review, consider adding a dedicated `submittedAt` column.
 */
export const getRecentActivity = cache(
  async (limit = 10): Promise<ActivityEvent[]> => {
    const sourceLimit = Math.max(1, limit)
    const [
      joined,
      signedIn,
      submitted,
      published,
      rejected,
      removed,
      reported,
    ] = await Promise.all([
      db
        .select({
          id: users.id,
          name: users.name,
          username: users.username,
          createdAt: users.createdAt,
        })
        .from(users)
        .orderBy(desc(users.createdAt))
        .limit(sourceLimit),

      db
        .select({
          id: loginEvents.id,
          userId: users.id,
          name: users.name,
          username: users.username,
          provider: loginEvents.provider,
          device: loginEvents.device,
          deviceDetail: loginEvents.deviceDetail,
          location: loginEvents.location,
          createdAt: loginEvents.createdAt,
        })
        .from(loginEvents)
        .innerJoin(users, eq(loginEvents.userId, users.id))
        .orderBy(desc(loginEvents.createdAt))
        .limit(sourceLimit),

      db
        .select({
          id: notes.id,
          title: notes.title,
          createdAt: notes.createdAt,
          userId: users.id,
          contributor: users.name,
          username: users.username,
        })
        .from(notes)
        .innerJoin(users, eq(notes.contributorId, users.id))
        .orderBy(desc(notes.createdAt))
        .limit(sourceLimit),

      db
        .select({
          id: notes.id,
          title: notes.title,
          publishedAt: notes.publishedAt,
          userId: users.id,
          contributor: users.name,
          username: users.username,
        })
        .from(notes)
        .innerJoin(users, eq(notes.contributorId, users.id))
        .where(isNotNull(notes.publishedAt))
        .orderBy(desc(notes.publishedAt))
        .limit(sourceLimit),

      db
        .select({
          id: notes.id,
          title: notes.title,
          updatedAt: notes.updatedAt,
          userId: users.id,
          contributor: users.name,
          username: users.username,
        })
        .from(notes)
        .innerJoin(users, eq(notes.contributorId, users.id))
        .where(eq(notes.status, "REJECTED"))
        .orderBy(desc(notes.updatedAt))
        .limit(sourceLimit),

      db
        .select({
          id: notes.id,
          title: notes.title,
          updatedAt: notes.updatedAt,
          userId: users.id,
          contributor: users.name,
          username: users.username,
        })
        .from(notes)
        .innerJoin(users, eq(notes.contributorId, users.id))
        .where(eq(notes.status, "REMOVED"))
        .orderBy(desc(notes.updatedAt))
        .limit(sourceLimit),

      db
        .select({
          id: reports.id,
          noteId: notes.id,
          noteTitle: notes.title,
          createdAt: reports.createdAt,
          reporter: users.name,
          reporterId: users.id,
          reporterUsername: users.username,
        })
        .from(reports)
        .innerJoin(notes, eq(reports.noteId, notes.id))
        .leftJoin(users, eq(reports.reporterId, users.id))
        .orderBy(desc(reports.createdAt))
        .limit(sourceLimit),
    ])

    const events: ActivityEvent[] = [
      ...joined.map((u) => ({
        type: "USER_JOINED" as const,
        id: `user-${u.id}`,
        actor: u.name,
        userId: u.id,
        username: u.username,
        timestamp: u.createdAt,
      })),
      ...signedIn.map((row) => ({
        type: "USER_SIGNED_IN" as const,
        id: `login-${row.id}`,
        actor: row.name,
        userId: row.userId,
        username: row.username,
        provider: row.provider,
        device: row.device,
        deviceDetail: row.deviceDetail,
        location: row.location,
        timestamp: row.createdAt,
      })),
      ...submitted.map((row) => ({
        type: "NOTE_SUBMITTED" as const,
        id: `submitted-${row.id}`,
        actor: row.contributor,
        userId: row.userId,
        username: row.username,
        noteId: row.id,
        noteTitle: row.title,
        timestamp: row.createdAt,
      })),
      ...published.map((row) => ({
        type: "NOTE_PUBLISHED" as const,
        id: `published-${row.id}`,
        actor: row.contributor,
        userId: row.userId,
        username: row.username,
        noteId: row.id,
        noteTitle: row.title,
        timestamp: row.publishedAt as Date,
      })),
      ...rejected.map((row) => ({
        type: "NOTE_REJECTED" as const,
        id: `rejected-${row.id}`,
        actor: row.contributor,
        userId: row.userId,
        username: row.username,
        noteId: row.id,
        noteTitle: row.title,
        timestamp: row.updatedAt,
      })),
      ...removed.map((row) => ({
        type: "NOTE_REMOVED" as const,
        id: `removed-${row.id}`,
        actor: row.contributor,
        userId: row.userId,
        username: row.username,
        noteId: row.id,
        noteTitle: row.title,
        timestamp: row.updatedAt,
      })),
      ...reported.map((row) => ({
        type: "REPORT_SUBMITTED" as const,
        id: `report-${row.id}`,
        actor: row.reporter,
        userId: row.reporterId,
        username: row.reporterUsername,
        noteId: row.noteId,
        noteTitle: row.noteTitle,
        timestamp: row.createdAt,
      })),
    ]

    return events
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit)
  }
)
