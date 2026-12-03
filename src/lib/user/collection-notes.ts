"use server"

import { and, eq, inArray } from "drizzle-orm"

import { getCurrentUser } from "@/lib/auth/get-current-user"
import { db } from "@/db"
import { collections, collectionNotes, notes } from "@/db"
import {
  CollectionTreeNode,
  getOwnerCollectionTreeWithNoteMembership,
} from "./collection-queries"
import { ActionResult, revalidateCollectionPaths } from "./collections"
import {
  CollectionPickerDataSchema,
  UpdateNoteCollectionsInput,
  UpdateNoteCollectionsSchema,
} from "@/validations/collection"
import {
  assertStorageLimitTx,
  getNewPrivateStorageBytesTx,
  lockUserStorage,
  StorageLimitError,
} from "./storage"

export async function getCollectionPickerData(input: {
  noteId: string
}): Promise<
  ActionResult<{ tree: CollectionTreeNode[]; noteCollectionIds: string[] }>
> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: "You must be signed in" }

  const parsed = CollectionPickerDataSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Invalid input" }

  const data = await getOwnerCollectionTreeWithNoteMembership({
    ownerId: user.id,
    noteId: parsed.data.noteId,
  })

  return { ok: true, data }
}

/**
 * Replaces a note's collection memberships with the selected set. Unchecking
 * an existing collection removes it; selecting a new one adds it. Private
 * membership is quota-checked before the transaction commits.
 */
export async function updateNoteCollections(
  input: UpdateNoteCollectionsInput
): Promise<
  ActionResult<{
    addedCount: number
    removedCount: number
    unchangedCount: number
  }>
> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: "You must be signed in" }

  const parsed = UpdateNoteCollectionsSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    }
  }

  const { noteId } = parsed.data
  const collectionIds = [...new Set(parsed.data.collectionIds)]

  try {
    const result = await db.transaction(async (tx) => {
      await lockUserStorage(tx, user.id)

      const [note] = await tx
        .select({
          id: notes.id,
          status: notes.status,
          contributorId: notes.contributorId,
        })
        .from(notes)
        .where(eq(notes.id, noteId))
        .limit(1)
        .for("update")

      if (
        !note ||
        note.status === "REMOVED" ||
        (note.contributorId !== user.id && note.status !== "PUBLISHED")
      ) {
        return { error: "This note is no longer available." }
      }

      // Load the owner's complete collection set so an empty selection can
      // remove every membership, not just memberships in the submitted ids.
      const owned = await tx
        .select({ id: collections.id, visibility: collections.visibility })
        .from(collections)
        .where(eq(collections.ownerId, user.id))

      const ownedIds = new Set(owned.map((collection) => collection.id))
      if (collectionIds.some((id) => !ownedIds.has(id))) {
        return {
          error: "You cannot manage one or more selected collections.",
        }
      }

      const existing = await tx
        .select({ collectionId: collectionNotes.collectionId })
        .from(collectionNotes)
        .innerJoin(
          collections,
          eq(collections.id, collectionNotes.collectionId)
        )
        .where(
          and(
            eq(collectionNotes.noteId, noteId),
            eq(collections.ownerId, user.id)
          )
        )

      const existingIds = new Set(existing.map((row) => row.collectionId))
      const selectedIds = new Set(collectionIds)
      const toInsert = collectionIds.filter((id) => !existingIds.has(id))
      const toRemove = [...existingIds].filter((id) => !selectedIds.has(id))
      const removedCount = toRemove.length
      const unchangedCount = existing.filter((row) =>
        selectedIds.has(row.collectionId)
      ).length

      const privateCollectionIds = new Set(
        owned
          .filter((collection) => collection.visibility === "PRIVATE")
          .map((collection) => collection.id)
      )
      const privateToInsert = toInsert.filter((id) =>
        privateCollectionIds.has(id)
      )

      if (privateToInsert.length > 0) {
        const additionalBytes = await getNewPrivateStorageBytesTx(tx, user.id, [
          noteId,
        ])
        await assertStorageLimitTx(tx, user.id, additionalBytes)
      }

      if (toRemove.length > 0) {
        await tx
          .delete(collectionNotes)
          .where(
            and(
              eq(collectionNotes.noteId, noteId),
              inArray(collectionNotes.collectionId, toRemove)
            )
          )
      }

      if (toInsert.length > 0) {
        await tx
          .insert(collectionNotes)
          .values(toInsert.map((collectionId) => ({ collectionId, noteId })))
          .onConflictDoNothing()
      }

      return {
        data: {
          addedCount: toInsert.length,
          removedCount,
          unchangedCount,
        },
      }
    })

    if ("error" in result) {
      return {
        ok: false,
        error: result.error ?? "Failed to update collection memberships.",
      }
    }

    revalidateCollectionPaths()
    return { ok: true, data: result.data }
  } catch (error) {
    if (error instanceof StorageLimitError) {
      return { ok: false, error: error.message }
    }

    throw error
  }
}
