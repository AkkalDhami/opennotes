import "server-only"

import { cache } from "react"
import { and, asc, eq, sql, type SQL } from "drizzle-orm"

import {
  badges,
  collectionNotes,
  collections,
  collectionSaves,
  contributorProfiles,
  contributorStats,
  db,
  notes,
  userBadges,
  users,
} from "@/db"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import {
  buildContributionActivity,
  getContributionActivity,
} from "@/lib/contributions/get-contribution-activity"
import { getContributorPublishedNotes } from "@/lib/admin/queries"
import { CONTRIBUTOR_SCORE } from "@/constants/badge.constants"
import type {
  ContributionActivity,
  ContributorChartMonth,
  ContributorPageDataPromises,
  ContributorProfile,
  ContributorRank,
  ContributorStats,
  NoteSort,
  PublicCollection,
  SocialLink,
  SocialPlatform,
} from "@/types/contributor"

import { getContributorRank } from "./get-contributor-rank"
import { syncContributorAchievements } from "./sync"

/** Slugs of badges the user currently holds — used to render earned vs. locked. */
export async function getEarnedBadgeSlugs(userId: string): Promise<string[]> {
  await syncContributorAchievements(userId)

  const rows = await db
    .select({ slug: badges.slug })
    .from(userBadges)
    .innerJoin(badges, eq(userBadges.badgeId, badges.id))
    .where(eq(userBadges.userId, userId))

  return rows.map((r) => r.slug)
}

const PUBLIC_SOCIAL_PLATFORMS: ReadonlySet<SocialPlatform> = new Set([
  "GITHUB",
  "LINKEDIN",
  "WEBSITE",
  "X",
  "YOUTUBE",
  "FACEBOOK",
  "INSTAGRAM",
])

const SOCIAL_PLATFORMS: ReadonlySet<string> = new Set([
  "GITHUB",
  "LINKEDIN",
  "WEBSITE",
  "X",
  "YOUTUBE",
  "FACEBOOK",
  "INSTAGRAM",
])

function isSocialPlatform(platform: string): platform is SocialPlatform {
  return SOCIAL_PLATFORMS.has(platform)
}

function toSocialLinks(
  links: readonly { platform: string; url: string }[],
  publicOnly: boolean
): SocialLink[] {
  return links.flatMap((link) => {
    const normalized =
      typeof link.platform === "string" ? link.platform.toUpperCase() : ""
    const platform = normalized === "TWITTER" ? "X" : normalized
    const isAllowed =
      isSocialPlatform(platform) &&
      (!publicOnly || PUBLIC_SOCIAL_PLATFORMS.has(platform))

    return isAllowed && typeof link.url === "string"
      ? [{ platform, url: link.url }]
      : []
  })
}

async function getContributorProfile(
  condition: SQL | undefined,
  publicOnly: boolean
): Promise<ContributorProfile | null> {
  const [row] = await db
    .select({
      id: contributorProfiles.id,
      userId: users.id,
      name: users.name,
      username: users.username,
      avatarUrl: users.avatarUrl,
      type: contributorProfiles.type,
      bio: sql<string | null>`coalesce(${contributorProfiles.bio})`.as("bio"),
      institutionName: contributorProfiles.institutionName,
      institutionType: contributorProfiles.institutionType,
      department: contributorProfiles.department,
      program: contributorProfiles.program,
      designation: contributorProfiles.designation,
      socialLinks: contributorProfiles.socialLinks,
      isVerified: contributorProfiles.isVerified,
      createdAt: contributorProfiles.createdAt,
      updatedAt: contributorProfiles.updatedAt,
      userCreatedAt: users.createdAt,
      userUpdatedAt: users.updatedAt,
    })
    .from(users)
    .leftJoin(contributorProfiles, eq(contributorProfiles.userId, users.id))
    .where(condition)
    .limit(1)

  if (!row?.userId) return null

  const userId = row.userId

  return {
    id: row.id ?? userId,
    userId,
    hasProfile: row.id !== null,
    name: row.name,
    username: row.username,
    avatarUrl: row.avatarUrl,
    type: row.type ?? "INDEPENDENT",
    bio: row.bio,
    institutionName: row.institutionName,
    institutionType: row.institutionType,
    department: row.department,
    program: row.program,
    designation: row.designation,
    socialLinks: toSocialLinks(row.socialLinks ?? [], publicOnly),
    isVerified: row.isVerified ?? false,
    createdAt: (row.createdAt ?? row.userCreatedAt).toISOString(),
    updatedAt: (row.updatedAt ?? row.userUpdatedAt).toISOString(),
  }
}

/** Public-safe contributor lookup. Private user fields are never selected. */
export const getPublicContributorByUsername = cache(
  async (username: string): Promise<ContributorProfile | null> => {
    const normalizedUsername = username.trim()
    if (!normalizedUsername) return null

    return getContributorProfile(
      and(
        sql`lower(${users.username}) = lower(${normalizedUsername})`,
        sql`exists (
          select 1
          from ${notes}
          where ${notes.contributorId} = ${users.id}
            and ${notes.status} = 'PUBLISHED'
        )`
      ),
      true
    )
  }
)

/**
 * Current-user lookup for the dashboard. Unlike the public username lookup,
 * this also works before the user has published their first note and keeps
 * every validated social platform available to the owner's edit form.
 */
export async function getContributorByUserId(
  userId: string
): Promise<ContributorProfile | null> {
  return getContributorProfile(eq(users.id, userId), false)
}

export async function getPublicContributorStats(
  userId: string
): Promise<ContributorStats> {
  const [row] = await db
    .select({
      notesCount: sql<number>`count(*)::int`,
      downloadsCount: sql<number>`coalesce(sum(${notes.downloadCount}), 0)::int`,
      viewsCount: sql<number>`coalesce(sum(${notes.viewCount}), 0)::int`,
      collectionsCount: sql<number>`(
        select count(*)::int
        from ${collections}
        where ${collections.ownerId} = ${userId}
          and ${collections.visibility} = 'PUBLIC'
      )`.mapWith(Number),
    })
    .from(notes)
    .where(and(eq(notes.contributorId, userId), eq(notes.status, "PUBLISHED")))

  return {
    notesCount: Number(row?.notesCount ?? 0),
    downloadsCount: Number(row?.downloadsCount ?? 0),
    viewsCount: Number(row?.viewsCount ?? 0),
    collectionsCount: Number(row?.collectionsCount ?? 0),
  }
}

export async function getPublicContributionActivity(
  userId: string
): Promise<ContributionActivity> {
  const activity = await getContributionActivity({ contributorId: userId })

  return {
    year: activity.year,
    days: activity.days,
    totalContributions: activity.total,
    activeDays: activity.activeDays,
    longestStreak: activity.longestStreak,
    rangeStart: `${activity.year}-01-01`,
    rangeEnd: `${activity.year}-12-31`,
  }
}

export async function getContributorSubjects(
  userId: string
): Promise<string[]> {
  const rows = await db
    .selectDistinct({ subject: notes.subject })
    .from(notes)
    .where(and(eq(notes.contributorId, userId), eq(notes.status, "PUBLISHED")))
    .orderBy(asc(notes.subject))

  return rows
    .map((row) => row.subject)
    .filter((subject) => Boolean(subject && subject !== "Unknown"))
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String).filter(Boolean)
  }

  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value)
      return Array.isArray(parsed) ? parsed.map(String).filter(Boolean) : []
    } catch {
      return []
    }
  }

  return []
}

export const getContributorInsights = cache(
  async (
    userId: string
  ): Promise<{
    publishedNotes: number
    downloadsCount: number
    viewsCount: number
    activity: ContributionActivity
    chartData: ContributorChartMonth[]
    subjects: string[]
    collectionsCount: number
    earnedBadgeSlugs: string[]
  }> => {
    const metrics = await syncContributorAchievements(userId)
    const [statsSnapshot] = await db
      .select({
        notesCount: contributorStats.noteCount,
        downloadsCount: contributorStats.downloadCount,
        viewsCount: contributorStats.viewCount,
      })
      .from(contributorStats)
      .where(eq(contributorStats.userId, userId))
      .limit(1)

    const year = new Date().getFullYear()
    const start = new Date(Date.UTC(year, 0, 1))
    const end = new Date(Date.UTC(year + 1, 0, 1))
    const result = await db.execute(sql`
      WITH contributor_notes AS (
        SELECT published_at, created_at, subject
        FROM ${notes}
        WHERE ${notes.contributorId} = ${userId}
          AND ${notes.status} = 'PUBLISHED'
      ),
      insights AS (
        SELECT 'month' AS kind,
               extract(month FROM published_at)::int::text AS item_key,
               count(*)::int AS item_count
        FROM contributor_notes
        WHERE published_at >= ${start}
          AND published_at < ${end}
        GROUP BY extract(month FROM published_at)
        UNION ALL
        SELECT 'day' AS kind,
               to_char(DATE(created_at), 'YYYY-MM-DD') AS item_key,
               count(*)::int AS item_count
        FROM contributor_notes
        WHERE created_at >= ${start}
          AND created_at < ${end}
        GROUP BY DATE(created_at)
        UNION ALL
        SELECT 'subject' AS kind,
               subject AS item_key,
               count(*)::int AS item_count
        FROM contributor_notes
        GROUP BY subject
      ),
      meta AS (
        SELECT
          (
            SELECT count(*)::int
            FROM ${collections}
            WHERE ${collections.ownerId} = ${userId}
              AND ${collections.visibility} = 'PUBLIC'
          ) AS collections_count,
          (
            SELECT coalesce(json_agg(${badges.slug}), '[]'::json)
            FROM ${userBadges}
            INNER JOIN ${badges} ON ${badges.id} = ${userBadges.badgeId}
            WHERE ${userBadges.userId} = ${userId}
          ) AS badge_slugs
      )
      SELECT insights.*, meta.collections_count, meta.badge_slugs
      FROM meta
      LEFT JOIN insights ON true
    `)

    const monthCounts = new Map<number, number>()
    const dayCounts = new Map<string, number>()
    const subjects = new Set<string>()

    for (const row of result.rows) {
      const count = Number(row.item_count)
      const key = String(row.item_key ?? "")

      if (row.kind === "month") {
        monthCounts.set(Number(key), count)
      } else if (row.kind === "day") {
        dayCounts.set(key, count)
      } else if (row.kind === "subject" && key && key !== "Unknown") {
        subjects.add(key)
      }
    }

    const chartData = Array.from({ length: 12 }, (_, index) => {
      const publishedNotes = monthCounts.get(index + 1) ?? 0

      return {
        month: new Intl.DateTimeFormat("en", {
          month: "short",
          timeZone: "UTC",
        }).format(new Date(Date.UTC(year, index, 1))),
        publishedNotes,
        contributionPoints: publishedNotes * CONTRIBUTOR_SCORE.PUBLISHED_NOTE,
      }
    })

    const activity = buildContributionActivity(year, dayCounts)

    return {
      publishedNotes: Number(
        statsSnapshot?.notesCount ?? metrics.publishedNotes
      ),
      downloadsCount: Number(
        statsSnapshot?.downloadsCount ?? metrics.downloads
      ),
      viewsCount: Number(statsSnapshot?.viewsCount ?? metrics.views),
      activity: {
        year: activity.year,
        days: activity.days,
        totalContributions: activity.total,
        activeDays: activity.activeDays,
        longestStreak: activity.longestStreak,
        rangeStart: `${year}-01-01`,
        rangeEnd: `${year}-12-31`,
      },
      chartData,
      subjects: [...subjects].sort(),
      collectionsCount: Number(result.rows[0]?.collections_count ?? 0),
      earnedBadgeSlugs: toStringArray(result.rows[0]?.badge_slugs),
    }
  }
)

/**
 * Returns public roots with public descendants nested underneath. A public
 * child of a private parent remains a root so its branch is discoverable
 * without exposing the private parent's name.
 */
export async function getContributorPublicCollections(
  userId: string
): Promise<PublicCollection[]> {
  const rows = await db
    .select({
      id: collections.id,
      parentId: collections.parentId,
      name: collections.name,
      slug: collections.slug,
      description: collections.description,
      visibility: collections.visibility,
      noteCount: sql<number>`(
        select count(*)::int
        from ${collectionNotes}
        inner join ${notes} on ${notes.id} = ${collectionNotes.noteId}
        where ${collectionNotes.collectionId} = ${collections.id}
          and ${notes.status} = 'PUBLISHED'
      )`.mapWith(Number),
      downloads: sql<number>`(
        select coalesce(sum(${notes.downloadCount}), 0)::int
        from ${collectionNotes}
        inner join ${notes} on ${notes.id} = ${collectionNotes.noteId}
        where ${collectionNotes.collectionId} = ${collections.id}
          and ${notes.status} = 'PUBLISHED'
      )`.mapWith(Number),
      views: sql<number>`(
        select coalesce(sum(${notes.viewCount}), 0)::int
        from ${collectionNotes}
        inner join ${notes} on ${notes.id} = ${collectionNotes.noteId}
        where ${collectionNotes.collectionId} = ${collections.id}
          and ${notes.status} = 'PUBLISHED'
      )`.mapWith(Number),
      saves: sql<number>`(
        select count(*)::int
        from ${collectionSaves}
        where ${collectionSaves.collectionId} = ${collections.id}
      )`.mapWith(Number),
    })
    .from(collections)
    .where(
      and(eq(collections.ownerId, userId), eq(collections.visibility, "PUBLIC"))
    )
    .orderBy(
      asc(collections.position),
      asc(collections.name),
      asc(collections.id)
    )

  const byId = new Map<string, PublicCollection>(
    rows.map((row) => [
      row.id,
      {
        ...row,
        noteCount: Number(row.noteCount),
        downloads: Number(row.downloads),
        views: Number(row.views),
        saves: Number(row.saves),
        childCollectionCount: 0,
        children: [],
      },
    ])
  )

  const roots: PublicCollection[] = []

  for (const collection of byId.values()) {
    const parent = collection.parentId
      ? byId.get(collection.parentId)
      : undefined

    if (parent) {
      parent.children ??= []
      parent.children.push(collection)
      parent.childCollectionCount += 1
    } else {
      roots.push(collection)
    }
  }

  return roots
}

interface ContributorPageDataOptions {
  page?: number
  sort?: NoteSort
}

export function getContributorPageDataPromises(
  contributor: ContributorProfile,
  { page = 1, sort = "newest" }: ContributorPageDataOptions = {}
): ContributorPageDataPromises {
  const safePage = Number.isInteger(page) ? Math.max(1, page) : 1
  const notesResult = getContributorPublishedNotes(
    contributor.userId,
    safePage,
    sort
  )
  const insights = getContributorInsights(contributor.userId)

  // Zero means "not ranked" and is hidden by ContributorRankBadge.
  const rank = getContributorRank(contributor.userId).then(
    (contributorRank): ContributorRank =>
      contributorRank
        ? {
            rank: contributorRank.rank,
            score: contributorRank.score,
            publishedNotes: contributorRank.publishedNotes,
            downloads: contributorRank.downloads,
            views: contributorRank.views,
            bookmarks: contributorRank.bookmarks,
          }
        : {
            rank: 0,
            score: 0,
            publishedNotes: 0,
            downloads: 0,
            views: 0,
            bookmarks: 0,
          }
  )

  return {
    contributor,
    isOwner: getCurrentUser().then((user) => user?.id === contributor.userId),
    stats: insights.then((contributorInsights) => ({
      notesCount: contributorInsights.publishedNotes,
      downloadsCount: contributorInsights.downloadsCount,
      viewsCount: contributorInsights.viewsCount,
      collectionsCount: contributorInsights.collectionsCount,
    })),
    rank,
    activity: insights.then((data) => data.activity),
    chartData: insights.then((data) => data.chartData),
    subjects: insights.then((data) => data.subjects),
    earnedBadgeSlugs: insights.then((data) => data.earnedBadgeSlugs),
    notes: notesResult.then((result) => result.notes),
    totalPages: notesResult.then((result) => result.totalPages),
    collections: getContributorPublicCollections(contributor.userId),
  }
}
