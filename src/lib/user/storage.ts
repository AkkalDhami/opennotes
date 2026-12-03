import "server-only"

import { and, eq, inArray, ne, or, sql } from "drizzle-orm"

import { USER_STORAGE_LIMIT_BYTES } from "@/constants/notes.constants"
import { collectionNotes, collections, db, notes, users } from "@/db"
import type { NoteStatus } from "@/db/schemas/note.schema"
import { formatFileSize } from "@/lib/notes/format"

const COUNTED_NOTE_STATUSES: readonly NoteStatus[] = [
  "DRAFT",
  "PENDING_REVIEW",
  "REJECTED",
]

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

export interface UserStorageUsage {
  usedBytes: number
  limitBytes: number
  remainingBytes: number
  percentage: number
}

export function countsTowardUserStorage(status: NoteStatus): boolean {
  return COUNTED_NOTE_STATUSES.includes(status)
}

function hasPrivateCollectionMembership(userId: string) {
  return sql<boolean>`exists (
    select 1
    from ${collectionNotes}
    inner join ${collections} on ${collections.id} = ${collectionNotes.collectionId}
    where ${collectionNotes.noteId} = ${notes.id}
      and ${collections.ownerId} = ${userId}
      and ${collections.visibility} = 'PRIVATE'
  )`
}

/**
 * A PDF counts once for its uploader while unpublished, and once for every
 * collection owner who files it in a private collection. The base `notes` scan
 * keeps duplicate memberships from charging the same file more than once.
 */
function countedStorageCondition(userId: string) {
  return and(
    ne(notes.status, "REMOVED"),
    or(
      and(
        eq(notes.contributorId, userId),
        inArray(notes.status, COUNTED_NOTE_STATUSES)
      ),
      hasPrivateCollectionMembership(userId)
    )
  )
}

/**
 * Returns only the bytes that adding `noteIds` to a private collection would
 * newly charge. The caller must hold the user's storage lock.
 */
export async function getNewPrivateStorageBytesTx(
  tx: Transaction,
  userId: string,
  noteIds: string[]
): Promise<number> {
  const uniqueNoteIds = [...new Set(noteIds)]
  if (uniqueNoteIds.length === 0) return 0

  const noteRows = await tx
    .select({
      id: notes.id,
      status: notes.status,
      contributorId: notes.contributorId,
      fileSizeBytes: notes.fileSizeBytes,
    })
    .from(notes)
    .where(inArray(notes.id, uniqueNoteIds))
    .for("update")

  const privateMemberships = await tx
    .select({ noteId: collectionNotes.noteId })
    .from(collectionNotes)
    .innerJoin(collections, eq(collections.id, collectionNotes.collectionId))
    .where(
      and(
        inArray(collectionNotes.noteId, uniqueNoteIds),
        eq(collections.ownerId, userId),
        eq(collections.visibility, "PRIVATE")
      )
    )

  const privateNoteIds = new Set(privateMemberships.map((row) => row.noteId))

  return noteRows.reduce((total, note) => {
    if (note.status === "REMOVED") return total

    const alreadyCounted =
      (note.contributorId === userId && countsTowardUserStorage(note.status)) ||
      privateNoteIds.has(note.id)

    return alreadyCounted ? total : total + note.fileSizeBytes
  }, 0)
}

export class StorageLimitError extends Error {
  constructor(usedBytes: number, additionalBytes: number, limitBytes: number) {
    const remainingBytes = Math.max(0, limitBytes - usedBytes)

    super(
      `Private storage needs ${formatFileSize(additionalBytes)}, but only ${formatFileSize(remainingBytes)} of your ${formatFileSize(limitBytes)} is available. Public PDFs count only when filed in a private collection.`
    )
    this.name = "StorageLimitError"
  }
}

function toStorageUsage(usedBytes: number): UserStorageUsage {
  return {
    usedBytes,
    limitBytes: USER_STORAGE_LIMIT_BYTES,
    remainingBytes: Math.max(0, USER_STORAGE_LIMIT_BYTES - usedBytes),
    percentage: Math.min(
      100,
      Math.round((usedBytes / USER_STORAGE_LIMIT_BYTES) * 100)
    ),
  }
}

export async function getUserStorageUsage(
  userId: string
): Promise<UserStorageUsage> {
  const [aggregate] = await db
    .select({
      usedBytes: sql<string>`coalesce(sum(${notes.fileSizeBytes}), 0)::bigint`,
    })
    .from(notes)
    .where(countedStorageCondition(userId))

  return toStorageUsage(Number(aggregate?.usedBytes ?? 0))
}

/** Serializes storage changes for one user so concurrent uploads cannot overbook. */
export async function lockUserStorage(
  tx: Transaction,
  userId: string
): Promise<void> {
  const [lockedUser] = await tx
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1)
    .for("update")

  if (!lockedUser) {
    throw new Error("Cannot lock storage for a missing user.")
  }
}

export async function assertStorageLimitTx(
  tx: Transaction,
  userId: string,
  additionalBytes: number
): Promise<void> {
  const [aggregate] = await tx
    .select({
      usedBytes: sql<string>`coalesce(sum(${notes.fileSizeBytes}), 0)::bigint`,
    })
    .from(notes)
    .where(countedStorageCondition(userId))

  const usedBytes = Number(aggregate?.usedBytes ?? 0)

  if (usedBytes + additionalBytes > USER_STORAGE_LIMIT_BYTES) {
    throw new StorageLimitError(
      usedBytes,
      additionalBytes,
      USER_STORAGE_LIMIT_BYTES
    )
  }
}

/**
 * Locks the note and every account whose quota can change before a status
 * transition. A published PDF in a private collection keeps occupying that
 * collection owner's quota even after it is unpublished or published again.
 */
export async function lockNoteForStorageTransitionTx(
  tx: Transaction,
  noteId: string,
  nextStatus: NoteStatus
) {
  const [initialNote] = await tx
    .select({ contributorId: notes.contributorId })
    .from(notes)
    .where(eq(notes.id, noteId))
    .limit(1)

  if (!initialNote) return null

  const privateOwners = await tx
    .select({ userId: collections.ownerId })
    .from(collectionNotes)
    .innerJoin(collections, eq(collections.id, collectionNotes.collectionId))
    .where(
      and(
        eq(collectionNotes.noteId, noteId),
        eq(collections.visibility, "PRIVATE")
      )
    )
    .groupBy(collections.ownerId)

  const affectedUserIds = [
    ...new Set([
      initialNote.contributorId,
      ...privateOwners.map((owner) => owner.userId),
    ]),
  ].sort()

  for (const userId of affectedUserIds) {
    await lockUserStorage(tx, userId)
  }

  const [note] = await tx
    .select()
    .from(notes)
    .where(eq(notes.id, noteId))
    .limit(1)
    .for("update")

  if (!note) return null

  const privateOwnerIds = new Set(privateOwners.map((owner) => owner.userId))

  for (const userId of affectedUserIds) {
    const hasPrivateMembership = privateOwnerIds.has(userId)
    const currentlyCounted =
      note.status !== "REMOVED" &&
      ((note.contributorId === userId &&
        countsTowardUserStorage(note.status)) ||
        hasPrivateMembership)
    const willCount =
      nextStatus !== "REMOVED" &&
      ((note.contributorId === userId && countsTowardUserStorage(nextStatus)) ||
        hasPrivateMembership)

    if (!currentlyCounted && willCount) {
      await assertStorageLimitTx(tx, userId, note.fileSizeBytes)
    }
  }

  return note
}
