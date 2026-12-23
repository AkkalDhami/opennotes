import { and, inArray, or, sql } from "drizzle-orm"

import {
  accounts,
  bookmarks,
  collectionNotes,
  collectionSaves,
  collections,
  contributorProfiles,
  contributorScoreEvents,
  contributorStats,
  db,
  noteModerationEvents,
  notes,
  reports,
  userBadges,
  users,
} from "@/db"
import { seedCollections, seedNotes, seedUsers } from "@/db/seed-data"
import {
  seedModerationEvents,
  seedScoreEvents,
} from "@/db/seed-engagement-data"
import { seedId } from "@/db/seed-utils"

const TEST_NOTE_SLUGS = [
  "test-private-storage-draft",
  "test-private-storage-review",
  "test-private-storage-rejected",
]

const TEST_COLLECTION_SLUGS = [
  "test-public-study-library",
  "test-public-algorithms",
  "test-public-databases",
  "test-private-study-library",
  "test-private-exam-prep",
  "test-private-drafts",
  "test-mixed-collection",
]

const DRY_RUN = process.argv.includes("--dry-run")

// Thrown at the end of a dry run so the transaction rolls back.
class DryRunRollback extends Error {
  constructor(readonly counts: Record<string, number>) {
    super("Dry run")
  }
}

function assertSafeTarget() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required. Run with --env-file=.env.")
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("Seed cleanup is disabled when NODE_ENV=production.")
  }

  const connection = new URL(databaseUrl)
  const host = connection.hostname.replace(/^\[|\]$/g, "").toLowerCase()
  const databaseName = decodeURIComponent(connection.pathname.slice(1))

  if (process.env.CLEAR_SEED_DATA_CONFIRM !== "YES") {
    throw new Error(
      "Set CLEAR_SEED_DATA_CONFIRM=YES to confirm removal of known seed/demo records."
    )
  }

  console.log(`Seed cleanup target: ${host}/${databaseName}`)
}

async function clearSeedData() {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(734221)`)

    const seedUserRows = await tx
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          inArray(
            users.email,
            seedUsers.map((user) => user.email)
          ),
          inArray(
            users.username,
            seedUsers.map((user) => user.username)
          )
        )
      )
    const userIds = seedUserRows.map((user) => user.id)

    const noteSlugs = [
      ...seedNotes.map((note) => note.slug),
      ...TEST_NOTE_SLUGS,
    ]
    const noteRows = await tx
      .select({ id: notes.id, slug: notes.slug })
      .from(notes)
      .where(
        or(
          and(
            inArray(
              notes.slug,
              seedNotes.map((note) => note.slug)
            ),
            inArray(notes.contributorId, userIds)
          ),
          inArray(notes.slug, TEST_NOTE_SLUGS)
        )
      )
    const noteIds = noteRows.map((note) => note.id)
    const noteIdSet = new Set(noteIds)
    const noteSlugSet = new Set(noteSlugs)

    const collectionSlugs = [
      ...seedCollections.map((collection) => collection.slug),
      ...TEST_COLLECTION_SLUGS,
    ]
    const collectionRows = await tx
      .select({ id: collections.id, slug: collections.slug })
      .from(collections)
      .where(
        or(
          and(
            inArray(
              collections.slug,
              seedCollections.map((collection) => collection.slug)
            ),
            inArray(collections.ownerId, userIds)
          ),
          inArray(collections.slug, TEST_COLLECTION_SLUGS)
        )
      )
    const collectionIds = collectionRows.map((collection) => collection.id)
    const collectionIdSet = new Set(collectionIds)
    const collectionSlugSet = new Set(collectionSlugs)

    if (collectionIds.length > 0) {
      const children = await tx
        .select({ id: collections.id })
        .from(collections)
        .where(inArray(collections.parentId, collectionIds))
      if (children.some((child) => !collectionIdSet.has(child.id))) {
        throw new Error(
          "Cleanup stopped: a non-seed collection is nested inside a seed collection. Move it first."
        )
      }
    }

    if (userIds.length > 0) {
      const authoredNotes = await tx
        .select({ slug: notes.slug })
        .from(notes)
        .where(inArray(notes.contributorId, userIds))
      const unexpectedNotes = authoredNotes.filter(
        (note) => !noteSlugSet.has(note.slug)
      )

      const ownedCollections = await tx
        .select({ slug: collections.slug })
        .from(collections)
        .where(inArray(collections.ownerId, userIds))
      const unexpectedCollections = ownedCollections.filter(
        (collection) => !collectionSlugSet.has(collection.slug)
      )

      if (unexpectedNotes.length > 0 || unexpectedCollections.length > 0) {
        throw new Error(
          "Cleanup stopped: a demo account owns records not identified as seed fixtures. Remove or preserve those records manually before retrying."
        )
      }

      const accountsForUsers = await tx
        .select({
          id: accounts.id,
          providerAccountId: accounts.providerAccountId,
        })
        .from(accounts)
        .where(inArray(accounts.userId, userIds))
      const expectedAccountIds = new Set(
        seedUsers.map((user) => seedId("account", user.username))
      )
      const expectedProviderAccountIds = new Set(
        seedUsers.map((user) => `seed-${user.provider}-${user.username}`)
      )

      if (
        accountsForUsers.some(
          (account) =>
            !expectedAccountIds.has(account.id) &&
            !expectedProviderAccountIds.has(account.providerAccountId)
        )
      ) {
        throw new Error(
          "Cleanup stopped: a demo account has a non-seed authentication account."
        )
      }

      const externalBookmarks = await tx
        .select({ noteId: bookmarks.noteId })
        .from(bookmarks)
        .where(inArray(bookmarks.userId, userIds))
      if (
        externalBookmarks.some((bookmark) => !noteIdSet.has(bookmark.noteId))
      ) {
        throw new Error(
          "Cleanup stopped: a demo account has bookmarks for non-seed notes."
        )
      }

      const externalCollectionSaves = await tx
        .select({ collectionId: collectionSaves.collectionId })
        .from(collectionSaves)
        .where(inArray(collectionSaves.userId, userIds))
      if (
        externalCollectionSaves.some(
          (save) => !collectionIdSet.has(save.collectionId)
        )
      ) {
        throw new Error(
          "Cleanup stopped: a demo account has saved non-seed collections."
        )
      }

      const expectedScoreEventIds = new Set(
        seedScoreEvents.map((event) => seedId("score-event", event.key))
      )
      const externalScoreEvents = await tx
        .select({
          id: contributorScoreEvents.id,
          noteId: contributorScoreEvents.noteId,
        })
        .from(contributorScoreEvents)
        .where(inArray(contributorScoreEvents.userId, userIds))
      if (
        externalScoreEvents.some(
          (event) =>
            !expectedScoreEventIds.has(event.id) &&
            (!event.noteId || !noteIdSet.has(event.noteId))
        )
      ) {
        throw new Error(
          "Cleanup stopped: a demo account has score events unrelated to seed notes."
        )
      }

      const externalReports = await tx
        .select({ noteId: reports.noteId })
        .from(reports)
        .where(
          or(
            inArray(reports.reporterId, userIds),
            inArray(reports.reviewedBy, userIds)
          )
        )
      if (externalReports.some((report) => !noteIdSet.has(report.noteId))) {
        throw new Error(
          "Cleanup stopped: a demo account is involved in reports for non-seed notes."
        )
      }

      const externalModerationEvents = await tx
        .select({ noteId: noteModerationEvents.noteId })
        .from(noteModerationEvents)
        .where(inArray(noteModerationEvents.adminId, userIds))
      if (
        externalModerationEvents.some((event) => !noteIdSet.has(event.noteId))
      ) {
        throw new Error(
          "Cleanup stopped: a demo account moderated non-seed notes."
        )
      }
    }

    const counts: Record<string, number> = {}

    const bookmarkConditions = []
    if (userIds.length > 0) {
      bookmarkConditions.push(inArray(bookmarks.userId, userIds))
    }
    if (noteIds.length > 0) {
      bookmarkConditions.push(inArray(bookmarks.noteId, noteIds))
    }
    if (bookmarkConditions.length > 0) {
      counts.bookmarks = (
        await tx
          .delete(bookmarks)
          .where(or(...bookmarkConditions)!)
          .returning({ userId: bookmarks.userId })
      ).length
    }

    const collectionNoteConditions = []
    if (collectionIds.length > 0) {
      collectionNoteConditions.push(
        inArray(collectionNotes.collectionId, collectionIds)
      )
    }
    if (noteIds.length > 0) {
      collectionNoteConditions.push(inArray(collectionNotes.noteId, noteIds))
    }
    if (collectionNoteConditions.length > 0) {
      counts.collectionNotes = (
        await tx
          .delete(collectionNotes)
          .where(or(...collectionNoteConditions)!)
          .returning({ noteId: collectionNotes.noteId })
      ).length
    }

    const collectionSaveConditions = []
    if (userIds.length > 0) {
      collectionSaveConditions.push(inArray(collectionSaves.userId, userIds))
    }
    if (collectionIds.length > 0) {
      collectionSaveConditions.push(
        inArray(collectionSaves.collectionId, collectionIds)
      )
    }
    if (collectionSaveConditions.length > 0) {
      counts.collectionSaves = (
        await tx
          .delete(collectionSaves)
          .where(or(...collectionSaveConditions)!)
          .returning({ userId: collectionSaves.userId })
      ).length
    }

    counts.reports = noteIds.length
      ? (
          await tx
            .delete(reports)
            .where(inArray(reports.noteId, noteIds))
            .returning({ id: reports.id })
        ).length
      : 0

    const moderationEventIds = seedModerationEvents.map((event) =>
      seedId("moderation-event", event.key)
    )
    counts.noteModerationEvents = noteIds.length
      ? (
          await tx
            .delete(noteModerationEvents)
            .where(
              or(
                inArray(noteModerationEvents.noteId, noteIds),
                inArray(noteModerationEvents.id, moderationEventIds)
              )
            )
            .returning({ id: noteModerationEvents.id })
        ).length
      : 0

    const scoreEventIds = seedScoreEvents.map((event) =>
      seedId("score-event", event.key)
    )
    counts.contributorScoreEvents = scoreEventIds.length
      ? (
          await tx
            .delete(contributorScoreEvents)
            .where(inArray(contributorScoreEvents.id, scoreEventIds))
            .returning({ id: contributorScoreEvents.id })
        ).length
      : 0

    if (userIds.length > 0) {
      counts.contributorProfiles = (
        await tx
          .delete(contributorProfiles)
          .where(inArray(contributorProfiles.userId, userIds))
          .returning({ id: contributorProfiles.id })
      ).length
      counts.contributorStats = (
        await tx
          .delete(contributorStats)
          .where(inArray(contributorStats.userId, userIds))
          .returning({ id: contributorStats.id })
      ).length
      counts.userBadges = (
        await tx
          .delete(userBadges)
          .where(inArray(userBadges.userId, userIds))
          .returning({ id: userBadges.id })
      ).length
      counts.accounts = (
        await tx
          .delete(accounts)
          .where(inArray(accounts.userId, userIds))
          .returning({ id: accounts.id })
      ).length
    } else {
      counts.contributorProfiles = 0
      counts.contributorStats = 0
      counts.userBadges = 0
      counts.accounts = 0
    }

    if (collectionIds.length > 0) {
      counts.collections = (
        await tx
          .delete(collections)
          .where(inArray(collections.id, collectionIds))
          .returning({ id: collections.id })
      ).length
    } else {
      counts.collections = 0
    }

    if (noteIds.length > 0) {
      counts.notes = (
        await tx
          .delete(notes)
          .where(inArray(notes.id, noteIds))
          .returning({ id: notes.id })
      ).length
    } else {
      counts.notes = 0
    }

    if (userIds.length > 0) {
      counts.users = (
        await tx
          .delete(users)
          .where(inArray(users.id, userIds))
          .returning({ id: users.id })
      ).length
    } else {
      counts.users = 0
    }

    if (DRY_RUN) throw new DryRunRollback(counts)

    return counts
  })
}

async function main() {
  assertSafeTarget()
  let counts: Record<string, number>
  try {
    counts = await clearSeedData()
  } catch (error) {
    if (!(error instanceof DryRunRollback)) throw error
    console.log("Dry run: nothing was deleted. These rows would be removed:")
    console.table(error.counts)
    return
  }
  console.log("Known seed/demo records cleared.")
  console.table(counts)
  console.log("No tables were truncated; non-seed records were preserved.")
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error("Seed cleanup failed:", error)
    process.exit(1)
  })
