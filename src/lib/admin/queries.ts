import "server-only"
import { and, asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm"

import { bookmarks, db, notes, users } from "@/db"
import type {
  ContributorPublishedNotesResult,
  NoteSort,
} from "@/types/contributor"
import type { PublicNote } from "@/types/note"
import { CONTRIBUTOR_SCORE } from "@/constants/badge.constants"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { calculateScore } from "@/lib/contributors/scoring"

export const CONTRIBUTORS_PER_PAGE = 20
export const TOP_CONTRIBUTORS_COUNT = 3
const CONTRIBUTOR_NOTES_PER_PAGE = 12

export type ContributorSort =
  | "contributions"
  | "recent"
  | "name"
  | "most-notes"
  | "most-downloads"
  | "most-views"
  | "most-bookmarks"
  | "name-desc"

export const VALID_CONTRIBUTOR_SORTS: readonly ContributorSort[] = [
  "contributions",
  "recent",
  "name",
  "most-notes",
  "most-downloads",
  "most-views",
  "most-bookmarks",
  "name-desc",
]

export interface ContributorListItem {
  id: string
  displayName: string
  username: string
  avatarUrl: string | null
  publishedNoteCount: number
  downloads: number
  views: number
  bookmarks: number
  score: number
  joinedAt: Date
  topSubject: string | null
}

export interface ContributorStats {
  totalContributors: number
  totalNotesShared: number
  totalSubjects: number
}

export interface ContributorDetail {
  id: string
  displayName: string
  username: string
  email: string
  avatarUrl: string | null
  joinedAt: Date
  publishedNoteCount: number
  subjects: string[]
}

export type ContributorNoteItem = Omit<PublicNote, "contributor">

/**
 * Site-wide contributor statistics. Computed entirely from PUBLISHED notes —
 * nothing is stored on the user row.
 */
export async function getContributorStats(): Promise<ContributorStats> {
  const [row] = await db
    .select({
      totalContributors: sql<number>`count(distinct ${notes.contributorId})`,
      totalNotesShared: sql<number>`count(${notes.id})`,
      totalSubjects: sql<number>`count(distinct ${notes.subject})`,
    })
    .from(notes)
    .where(eq(notes.status, "PUBLISHED"))

  return {
    totalContributors: Number(row?.totalContributors ?? 0),
    totalNotesShared: Number(row?.totalNotesShared ?? 0),
    totalSubjects: Number(row?.totalSubjects ?? 0),
  }
}

/**
 * Subquery: one row per contributor with their PUBLISHED contribution counts
 * and score. Reused so contributor eligibility and leaderboard ordering stay
 * consistent across queries.
 */
function publishedCountsSubquery() {
  const noteCounts = db
    .select({
      contributorId: notes.contributorId,
      publishedNoteCount: sql<number>`count(${notes.id})::int`.as(
        "published_note_count"
      ),
      downloads: sql<number>`coalesce(sum(${notes.downloadCount}), 0)::int`.as(
        "downloads"
      ),
      views: sql<number>`coalesce(sum(${notes.viewCount}), 0)::int`.as("views"),
      publishedNoteAt: sql<Date>`max(${notes.publishedAt})`.as(
        "published_note_at"
      ),
    })
    .from(notes)
    .where(eq(notes.status, "PUBLISHED"))
    .groupBy(notes.contributorId)
    .as("note_counts")

  const bookmarkCounts = db
    .select({
      contributorId: notes.contributorId,
      bookmarks: sql<number>`count(${bookmarks.noteId})::int`.as("bookmarks"),
    })
    .from(bookmarks)
    .innerJoin(notes, eq(bookmarks.noteId, notes.id))
    .where(eq(notes.status, "PUBLISHED"))
    .groupBy(notes.contributorId)
    .as("bookmark_counts")

  const bookmarkCount = sql<number>`coalesce(${bookmarkCounts.bookmarks}, 0)::int`

  return db
    .select({
      contributorId: noteCounts.contributorId,
      publishedNoteCount: noteCounts.publishedNoteCount,
      downloads: noteCounts.downloads,
      views: noteCounts.views,
      bookmarks: bookmarkCount.as("bookmarks"),
      publishedNoteAt: noteCounts.publishedNoteAt,
      score: sql<number>`round(
        ${noteCounts.publishedNoteCount} * ${CONTRIBUTOR_SCORE.PUBLISHED_NOTE}::numeric
        + ${noteCounts.downloads} * ${CONTRIBUTOR_SCORE.DOWNLOAD}::numeric
        + ${noteCounts.views} * ${CONTRIBUTOR_SCORE.VIEW}::numeric
        + ${bookmarkCount} * ${CONTRIBUTOR_SCORE.BOOKMARK}::numeric
      )`.as("score"),
    })
    .from(noteCounts)
    .leftJoin(
      bookmarkCounts,
      eq(noteCounts.contributorId, bookmarkCounts.contributorId)
    )
    .as("contributor_counts")
}

/**
 * Batch-fetch each contributor's most-published subject in a single query
 * (no N+1) using a window function to rank subjects per contributor.
 */
async function getTopSubjectsForUsers(
  userIds: string[]
): Promise<Map<string, string>> {
  if (userIds.length === 0) return new Map()

  const ranked = db
    .select({
      contributorId: notes.contributorId,
      subject: notes.subject,
      rn: sql<number>`row_number() over (
        partition by ${notes.contributorId}
        order by count(*) desc, ${notes.subject} asc
      )`.as("rn"),
    })
    .from(notes)
    .where(
      and(eq(notes.status, "PUBLISHED"), inArray(notes.contributorId, userIds))
    )
    .groupBy(notes.contributorId, notes.subject)
    .as("ranked_subjects")

  const rows = await db
    .select({
      contributorId: ranked.contributorId,
      subject: ranked.subject,
    })
    .from(ranked)
    .where(eq(ranked.rn, 1))

  const map = new Map<string, string>()
  for (const row of rows) {
    map.set(row.contributorId, row.subject)
  }
  return map
}

/**
 * Top N contributors by contribution points, with deterministic tiebreaks so
 * equal scores don't reshuffle between renders.
 */
export async function getTopContributors(): Promise<ContributorListItem[]> {
  try {
    const counts = publishedCountsSubquery()

    const rows = await db
      .select({
        id: users.id,
        displayName: users.name,
        username: users.username,
        avatarUrl: users.avatarUrl,
        joinedAt: users.createdAt,
        publishedNoteCount: counts.publishedNoteCount,
        downloads: counts.downloads,
        views: counts.views,
        bookmarks: counts.bookmarks,
      })
      .from(counts)
      .innerJoin(users, eq(counts.contributorId, users.id))
      .orderBy(
        desc(counts.score),
        desc(counts.downloads),
        desc(counts.bookmarks),
        asc(users.username)
      )
      .limit(TOP_CONTRIBUTORS_COUNT)

    const topSubjects = await getTopSubjectsForUsers(rows.map((r) => r.id))

    return rows.map((row) => {
      const publishedNoteCount = Number(row.publishedNoteCount)
      const downloads = Number(row.downloads)
      const views = Number(row.views)
      const bookmarks = Number(row.bookmarks)

      return {
        ...row,
        publishedNoteCount,
        downloads,
        views,
        bookmarks,
        score: calculateScore({
          publishedNotes: publishedNoteCount,
          downloads,
          views,
          bookmarks,
        }),
        topSubject: topSubjects.get(row.id) ?? null,
      }
    })
  } catch (error) {
    console.error("getTopContributors failed:", error)
    throw error
  }
}

interface GetContributorsParams {
  search?: string
  sort?: ContributorSort
  page?: number
  pageSize?: number
}

interface GetContributorsResult {
  contributors: ContributorListItem[]
  totalCount: number
  totalPages: number
  page: number
}

/**
 * Paginated, searchable, sortable contributor list. A user only appears
 * here if the inner join to `contributor_counts` matches — i.e. they have
 * at least one PUBLISHED note. Search and count both hit the database;
 * nothing is loaded into memory and filtered in JS.
 */
export async function getContributors({
  search,
  sort = "contributions",
  page = 1,
  pageSize = CONTRIBUTORS_PER_PAGE,
}: GetContributorsParams): Promise<GetContributorsResult> {
  const counts = publishedCountsSubquery()
  const safePage = Math.max(1, page)
  const trimmedSearch = search?.trim()

  const searchCondition = trimmedSearch
    ? or(
        ilike(users.name, `%${trimmedSearch}%`),
        ilike(users.username, `%${trimmedSearch}%`)
      )
    : undefined

  const orderBy = (() => {
    switch (sort) {
      case "recent":
        return [desc(users.createdAt), asc(users.username)]
      case "name":
        return [asc(users.name), asc(users.username)]
      case "name-desc":
        return [desc(users.name), asc(users.username)]
      case "most-notes":
        return [
          desc(counts.publishedNoteCount),
          desc(counts.score),
          asc(users.username),
        ]
      case "most-downloads":
        return [desc(counts.downloads), desc(counts.score), asc(users.username)]
      case "most-views":
        return [desc(counts.views), desc(counts.score), asc(users.username)]
      case "most-bookmarks":
        return [desc(counts.bookmarks), desc(counts.score), asc(users.username)]
      case "contributions":
      default:
        return [
          desc(counts.score),
          desc(counts.downloads),
          desc(counts.bookmarks),
          asc(users.username),
        ]
    }
  })()

  const [rows, totalRow] = await Promise.all([
    db
      .select({
        id: users.id,
        displayName: users.name,
        username: users.username,
        avatarUrl: users.avatarUrl,
        joinedAt: users.createdAt,
        publishedNoteCount: counts.publishedNoteCount,
        downloads: counts.downloads,
        views: counts.views,
        bookmarks: counts.bookmarks,
      })
      .from(counts)
      .innerJoin(users, eq(counts.contributorId, users.id))
      .where(searchCondition)
      .orderBy(...orderBy)
      .limit(pageSize)
      .offset((safePage - 1) * pageSize),
    db
      .select({ total: sql<number>`count(*)` })
      .from(counts)
      .innerJoin(users, eq(counts.contributorId, users.id))
      .where(searchCondition),
  ])

  const totalCount = Number(totalRow[0]?.total ?? 0)
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))

  const topSubjects = await getTopSubjectsForUsers(rows.map((r) => r.id))

  return {
    contributors: rows.map((row) => {
      const publishedNoteCount = Number(row.publishedNoteCount)
      const downloads = Number(row.downloads)
      const views = Number(row.views)
      const bookmarks = Number(row.bookmarks)

      return {
        ...row,
        publishedNoteCount,
        downloads,
        views,
        bookmarks,
        score: calculateScore({
          publishedNotes: publishedNoteCount,
          downloads,
          views,
          bookmarks,
        }),
        topSubject: topSubjects.get(row.id) ?? null,
      }
    }),
    totalCount,
    totalPages,
    page: safePage,
  }
}

/**
 * Single contributor by username. Returns null both when the user doesn't
 * exist AND when they exist but have zero PUBLISHED notes — either way
 * they are not a public contributor, so callers should 404.
 */
export async function getContributorByUsername(
  username: string
): Promise<ContributorDetail | null> {
  const counts = publishedCountsSubquery()

  const [row] = await db
    .select({
      id: users.id,
      displayName: users.name,
      username: users.username,
      email: users.email,
      avatarUrl: users.avatarUrl,
      joinedAt: users.createdAt,
      publishedNoteCount: counts.publishedNoteCount,
    })
    .from(users)
    .innerJoin(counts, eq(counts.contributorId, users.id))
    .where(ilike(users.username, username))
    .limit(1)

  if (!row) return null

  const subjectRows = await db
    .selectDistinct({ subject: notes.subject })
    .from(notes)
    .where(and(eq(notes.contributorId, row.id), eq(notes.status, "PUBLISHED")))
    .orderBy(asc(notes.subject))

  return {
    ...row,
    publishedNoteCount: Number(row.publishedNoteCount),
    subjects: subjectRows.map((s) => s.subject),
  }
}

/**
 * A contributor's PUBLISHED notes only. PENDING_REVIEW / REJECTED / REMOVED
 * / DRAFT notes are never selectable here — the WHERE clause is hardcoded,
 * not passed in, so this function can't accidentally leak them.
 */
export async function getContributorPublishedNotes(
  contributorId: string,
  page = 1,
  sort: NoteSort = "newest"
): Promise<ContributorPublishedNotesResult & { totalCount: number }> {
  const safePage = Math.max(1, page)
  const orderBy =
    sort === "oldest"
      ? [asc(notes.publishedAt), asc(notes.id)]
      : sort === "most_downloaded"
        ? [desc(notes.downloadCount), desc(notes.publishedAt), asc(notes.id)]
        : sort === "most_viewed"
          ? [desc(notes.viewCount), desc(notes.publishedAt), asc(notes.id)]
          : [desc(notes.publishedAt), asc(notes.id)]

  const user = await getCurrentUser()

  const rows = await db
    .select({
      id: notes.id,
      slug: notes.slug,
      title: notes.title,
      description: notes.description,
      subject: notes.subject,
      category: notes.category,
      educationLevel: notes.educationLevel,
      grade: notes.grade,
      publishedAt: notes.publishedAt,
      lastModifiedAt: notes.updatedAt,
      downloadCount: notes.downloadCount,
      academicYear: notes.academicYear,
      tags: notes.tags,
      pageCount: notes.pageCount,
      fileSizeBytes: notes.fileSizeBytes,
      course: notes.course,
      topic: notes.topic,
      contributorId: users.id,
      contributorName: users.name,
      contributorUsername: users.username,
      contributorAvatarUrl: users.avatarUrl,

      sourceType: notes.sourceType,
      sourceUrl: notes.sourceUrl,
      originalAuthor: notes.originalAuthor,
      viewCount: notes.viewCount,
      totalCount: sql<number>`count(*) over()`.mapWith(Number),

      isBookmarked: user
        ? sql<boolean>`EXISTS (
          SELECT 1
          FROM bookmarks b
          WHERE b.note_id = ${notes.id}
            AND b.user_id = ${user.id}
        )`
        : sql<boolean>`false`,
    })
    .from(notes)
    .innerJoin(users, eq(notes.contributorId, users.id))
    .where(
      and(eq(notes.contributorId, contributorId), eq(notes.status, "PUBLISHED"))
    )
    .orderBy(...orderBy)
    .limit(CONTRIBUTOR_NOTES_PER_PAGE)
    .offset((safePage - 1) * CONTRIBUTOR_NOTES_PER_PAGE)

  const totalCount =
    rows[0]?.totalCount ??
    Number(
      (
        await db
          .select({ total: sql<number>`count(*)` })
          .from(notes)
          .where(
            and(
              eq(notes.contributorId, contributorId),
              eq(notes.status, "PUBLISHED")
            )
          )
      )[0]?.total ?? 0
    )

  return {
    notes: rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      subject: r.subject,
      category: r.category,
      educationLevel: r.educationLevel,
      grade: r.grade,
      publishedAt: r.publishedAt ? new Date(r.publishedAt) : new Date(),
      lastModifiedAt: r.lastModifiedAt ? new Date(r.lastModifiedAt) : null,
      downloadCount: Number(r.downloadCount),
      academicYear: r.academicYear,
      tags: r.tags || [],
      pageCount: Number(r.pageCount),
      fileSizeBytes: Number(r.fileSizeBytes),
      course: r.course,
      description: r.description,
      viewCount: Number(r.viewCount),
      topic: r.topic,
      originalAuthor: r.originalAuthor,
      sourceType: r.sourceType,
      sourceUrl: r.sourceUrl,
      isBookmarked: Boolean(r.isBookmarked),
      contributor: {
        id: r.contributorId,
        name: r.contributorName,
        username: r.contributorUsername,
        avatarUrl: r.contributorAvatarUrl,
      },
    })),
    totalCount,
    totalPages: Math.max(1, Math.ceil(totalCount / CONTRIBUTOR_NOTES_PER_PAGE)),
  }
}
