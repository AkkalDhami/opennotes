import "server-only"

import { bookmarks, db, notes } from "@/db"
import { asc, eq, sql } from "drizzle-orm"
import { CONTRIBUTOR_SCORE } from "@/constants/badge.constants"

export interface ContributorRank {
  contributorId: string
  rank: number
  score: number
  publishedNotes: number
  downloads: number
  views: number
  bookmarks: number
}

export interface ContributorLeaderboardEntry extends ContributorRank {
  earliestAchievement: Date | null
}

function rankedContributorsSubquery() {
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

  const contributorScores = db
    .select({
      contributorId: notes.contributorId,
      publishedNotes: sql<number>`count(distinct ${notes.id})::int`.as(
        "published_notes"
      ),
      downloads: sql<number>`coalesce(sum(${notes.downloadCount}), 0)::int`.as(
        "downloads"
      ),
      views: sql<number>`coalesce(sum(${notes.viewCount}), 0)::int`.as("views"),
      bookmarks: bookmarkCount.as("bookmarks"),
      earliestAchievement: sql<Date>`min(${notes.publishedAt})`.as(
        "earliest_achievement"
      ),
      score: sql<number>`round(
        count(distinct ${notes.id}) * ${CONTRIBUTOR_SCORE.PUBLISHED_NOTE}::numeric
        + coalesce(sum(${notes.downloadCount}), 0) * ${CONTRIBUTOR_SCORE.DOWNLOAD}::numeric
        + coalesce(sum(${notes.viewCount}), 0) * ${CONTRIBUTOR_SCORE.VIEW}::numeric
        + ${bookmarkCount} * ${CONTRIBUTOR_SCORE.BOOKMARK}::numeric
      )`.as("score"),
    })
    .from(notes)
    .leftJoin(
      bookmarkCounts,
      eq(notes.contributorId, bookmarkCounts.contributorId)
    )
    .where(eq(notes.status, "PUBLISHED"))
    .groupBy(notes.contributorId, bookmarkCounts.bookmarks)
    .as("contributor_scores")

  return db
    .select({
      contributorId: contributorScores.contributorId,
      rank: sql<number>`row_number() over (
        order by ${contributorScores.score} desc,
          ${contributorScores.downloads} desc,
          ${contributorScores.bookmarks} desc,
          ${contributorScores.views} desc,
          ${contributorScores.publishedNotes} desc,
          ${contributorScores.earliestAchievement} asc,
          ${contributorScores.contributorId} asc
      )`.as("rank"),
      publishedNotes: contributorScores.publishedNotes,
      downloads: contributorScores.downloads,
      views: contributorScores.views,
      bookmarks: contributorScores.bookmarks,
      earliestAchievement: contributorScores.earliestAchievement,
      score: contributorScores.score,
    })
    .from(contributorScores)
    .as("ranked_contributors")
}

export async function getContributorLeaderboard(
  limit = 50
): Promise<ContributorLeaderboardEntry[]> {
  const ranked = rankedContributorsSubquery()
  const rows = await db
    .select()
    .from(ranked)
    .orderBy(asc(ranked.rank))
    .limit(limit)

  return rows.map((row) => ({
    contributorId: row.contributorId,
    rank: Number(row.rank),
    score: Number(row.score),
    publishedNotes: Number(row.publishedNotes),
    downloads: Number(row.downloads),
    views: Number(row.views),
    bookmarks: Number(row.bookmarks),
    earliestAchievement: row.earliestAchievement,
  }))
}

export async function getContributorRank(
  contributorId: string
): Promise<ContributorRank | null> {
  const ranked = rankedContributorsSubquery()
  const [row] = await db
    .select()
    .from(ranked)
    .where(eq(ranked.contributorId, contributorId))
    .limit(1)

  if (!row) return null

  return {
    contributorId: row.contributorId,
    rank: Number(row.rank),
    score: Number(row.score),
    publishedNotes: Number(row.publishedNotes),
    downloads: Number(row.downloads),
    views: Number(row.views),
    bookmarks: Number(row.bookmarks),
  }
}
