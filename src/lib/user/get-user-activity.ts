import "server-only"

import { and, eq, gte, lt, sql, asc, desc, count } from "drizzle-orm"

import { contributorScoreEvents, db, notes, NoteStatus } from "@/db"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import type { ContributorChartMonth } from "@/types/contributor"
import {
  DEFAULT_ACTIVITY_YEAR,
  type ActivityYear,
} from "@/constants/activity.constants"

export type ActivityStatus = NoteStatus | "ALL"

export type ActivityDateFilter = "day" | "month" | "year" | "all"

export interface UserActivityStats {
  totalNotes: number
  publishedNotes: number
  pendingNotes: number
  draftNotes: number
  rejectedNotes: number
  totalDownloads: number
  totalViews: number
}

export type UserScoreEvent = {
  id: string
  type: typeof contributorScoreEvents.$inferSelect.type
  points: number
  noteTitle: string | null
  createdAt: Date
}

export interface UserActivityNote {
  id: string
  slug: string
  title: string
  description: string | null
  subject: string
  category: string
  educationLevel: string
  course: string | null
  grade: string | null
  topic: string | null
  academicYear: string | null
  status: NoteStatus
  tags: string[] | null
  downloadCount: number
  viewCount: number
  fileSizeBytes: number | null
  pageCount: number | null
  createdAt: Date
  publishedAt: Date | null
  rejectionReason: string | null
  bookmarked?: boolean
}

export type UserActivityTimelineNote = Pick<
  UserActivityNote,
  | "id"
  | "slug"
  | "title"
  | "subject"
  | "status"
  | "downloadCount"
  | "viewCount"
  | "createdAt"
  | "publishedAt"
>

export interface UserActivityFilters {
  status?: ActivityStatus
  subject?: string
  dateFilter?: ActivityDateFilter
  dateValue?: string // YYYY-MM-DD for day, YYYY-MM for month, YYYY for year
  page?: number
  pageSize?: number
}

export interface ActivityGroup {
  date: Date
  label: string
  notes: UserActivityTimelineNote[]
}

export interface PaginatedActivityGroups {
  groups: ActivityGroup[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  totalNotes: number
}

const PAGE_SIZE = 20

export async function getUserScoreEvents(
  limit = 20
): Promise<UserScoreEvent[]> {
  const currentUser = await getCurrentUser()
  if (!currentUser) return []

  const rows = await db
    .select({
      id: contributorScoreEvents.id,
      type: contributorScoreEvents.type,
      points: contributorScoreEvents.points,
      noteTitle: notes.title,
      createdAt: contributorScoreEvents.createdAt,
    })
    .from(contributorScoreEvents)
    .leftJoin(notes, eq(contributorScoreEvents.noteId, notes.id))
    .where(eq(contributorScoreEvents.userId, currentUser.id))
    .orderBy(desc(contributorScoreEvents.createdAt))
    .limit(limit)

  return rows.map((row) => ({
    ...row,
    points: Number(row.points),
  }))
}

function getDateRange(
  dateFilter: ActivityDateFilter,
  dateValue?: string
): { start: Date; end: Date } | null {
  if (dateFilter === "all" || !dateValue) return null

  let start: Date
  let end: Date

  switch (dateFilter) {
    case "day": {
      // dateValue format: YYYY-MM-DD
      const [year, month, day] = dateValue.split("-").map(Number)
      start = new Date(Date.UTC(year, month - 1, day))
      end = new Date(Date.UTC(year, month - 1, day + 1))
      break
    }
    case "month": {
      // dateValue format: YYYY-MM
      const [year, month] = dateValue.split("-").map(Number)
      start = new Date(Date.UTC(year, month - 1, 1))
      end = new Date(Date.UTC(year, month, 1))
      break
    }
    case "year": {
      // dateValue format: YYYY
      const year = Number(dateValue)
      start = new Date(Date.UTC(year, 0, 1))
      end = new Date(Date.UTC(year + 1, 0, 1))
      break
    }
    default:
      return null
  }

  return { start, end }
}

export async function getUserActivityStats(): Promise<UserActivityStats> {
  const currentUser = await getCurrentUser()

  if (!currentUser) {
    return {
      totalNotes: 0,
      publishedNotes: 0,
      pendingNotes: 0,
      draftNotes: 0,
      rejectedNotes: 0,
      totalDownloads: 0,
      totalViews: 0,
    }
  }

  const [row] = await db
    .select({
      totalNotes: sql<number>`count(*)::int`,
      publishedNotes: sql<number>`
        count(*) filter (where ${notes.status} = 'PUBLISHED')::int
      `,
      pendingNotes: sql<number>`
        count(*) filter (where ${notes.status} = 'PENDING_REVIEW')::int
      `,
      draftNotes: sql<number>`
        count(*) filter (where ${notes.status} = 'DRAFT')::int
      `,
      rejectedNotes: sql<number>`
        count(*) filter (where ${notes.status} = 'REJECTED')::int
      `,
      totalDownloads: sql<number>`
        coalesce(sum(${notes.downloadCount}), 0)::int
      `,
      totalViews: sql<number>`
        coalesce(sum(${notes.viewCount}), 0)::int
      `,
    })
    .from(notes)
    .where(
      and(
        eq(notes.contributorId, currentUser.id),
        // REMOVED notes don't appear in activity
        sql`${notes.status} <> 'REMOVED'`
      )
    )

  return {
    totalNotes: Number(row?.totalNotes ?? 0),
    publishedNotes: Number(row?.publishedNotes ?? 0),
    pendingNotes: Number(row?.pendingNotes ?? 0),
    draftNotes: Number(row?.draftNotes ?? 0),
    rejectedNotes: Number(row?.rejectedNotes ?? 0),
    totalDownloads: Number(row?.totalDownloads ?? 0),
    totalViews: Number(row?.totalViews ?? 0),
  }
}

export async function getUserMonthlyActivity(
  year: ActivityYear = DEFAULT_ACTIVITY_YEAR
): Promise<ContributorChartMonth[]> {
  const currentUser = await getCurrentUser()

  if (!currentUser) {
    return []
  }

  const start = new Date(Date.UTC(year, 0, 1))
  const end = new Date(Date.UTC(year + 1, 0, 1))

  const rows = await db
    .select({
      month: sql<number>`extract(month from ${notes.createdAt})::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(notes)
    .where(
      and(
        eq(notes.contributorId, currentUser.id),
        // Count notes of all non-removed statuses by creation date
        sql`${notes.status} <> 'REMOVED'`,
        gte(notes.createdAt, start),
        lt(notes.createdAt, end)
      )
    )
    .groupBy(sql`extract(month from ${notes.createdAt})`)

  const byMonth = new Map(
    rows.map((row) => [Number(row.month), Number(row.count)])
  )

  return Array.from({ length: 12 }, (_, index) => {
    const notesCount = byMonth.get(index + 1) ?? 0
    return {
      month: new Intl.DateTimeFormat("en", {
        month: "short",
        timeZone: "UTC",
      }).format(new Date(Date.UTC(year, index, 1))),
      publishedNotes: notesCount,
      contributionPoints: notesCount,
    }
  })
}

export async function getUserActivityTimeline(
  filters: UserActivityFilters = {}
): Promise<{
  items: UserActivityTimelineNote[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}> {
  const currentUser = await getCurrentUser()

  if (!currentUser) {
    return {
      items: [],
      page: 1,
      pageSize: PAGE_SIZE,
      totalCount: 0,
      totalPages: 0,
    }
  }

  const page = Math.max(1, filters.page ?? 1)
  const pageSize = Math.max(1, Math.min(100, filters.pageSize ?? PAGE_SIZE))

  const conditions = [
    eq(notes.contributorId, currentUser.id),
    sql`${notes.status} <> 'REMOVED'`,
  ]

  if (filters.status && filters.status !== "ALL") {
    conditions.push(eq(notes.status, filters.status as NoteStatus))
  }

  if (filters.subject) {
    conditions.push(eq(notes.subject, filters.subject))
  }

  const [items, [{ totalCount }]] = await Promise.all([
    db
      .select({
        id: notes.id,
        slug: notes.slug,
        title: notes.title,
        subject: notes.subject,
        status: notes.status,
        downloadCount: notes.downloadCount,
        viewCount: notes.viewCount,
        createdAt: notes.createdAt,
        publishedAt: notes.publishedAt,
      })
      .from(notes)
      .where(and(...conditions))
      .orderBy(desc(notes.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .select({ totalCount: count() })
      .from(notes)
      .where(and(...conditions)),
  ])

  return {
    items: items.map((item) => ({
      ...item,
      createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
      publishedAt: item.publishedAt ? new Date(item.publishedAt) : null,
    })),
    page,
    pageSize,
    totalCount: Number(totalCount),
    totalPages: Math.max(1, Math.ceil(Number(totalCount) / pageSize)),
  }
}

/**
 * Returns user activities grouped by date (day) for timeline view.
 * Supports date filtering (day, month, year) and pagination.
 */
export async function getUserActivityByDate(
  filters: UserActivityFilters = {}
): Promise<PaginatedActivityGroups> {
  const currentUser = await getCurrentUser()

  if (!currentUser) {
    return {
      groups: [],
      page: 1,
      pageSize: PAGE_SIZE,
      totalCount: 0,
      totalPages: 0,
      totalNotes: 0,
    }
  }

  const page = Math.max(1, filters.page ?? 1)
  const pageSize = Math.max(1, Math.min(100, filters.pageSize ?? PAGE_SIZE))

  const conditions = [
    eq(notes.contributorId, currentUser.id),
    sql`${notes.status} <> 'REMOVED'`,
  ]

  if (filters.status && filters.status !== "ALL") {
    conditions.push(eq(notes.status, filters.status as NoteStatus))
  }

  if (filters.subject) {
    conditions.push(eq(notes.subject, filters.subject))
  }

  // Add date range filter
  const dateRange = getDateRange(filters.dateFilter ?? "all", filters.dateValue)
  if (dateRange) {
    conditions.push(gte(notes.createdAt, dateRange.start))
    conditions.push(lt(notes.createdAt, dateRange.end))
  }

  // First, get total count for pagination
  const [{ totalCount }] = await db
    .select({ totalCount: count() })
    .from(notes)
    .where(and(...conditions))

  // Fetch paginated notes
  const items = await db
    .select({
      id: notes.id,
      slug: notes.slug,
      title: notes.title,
      subject: notes.subject,
      status: notes.status,
      downloadCount: notes.downloadCount,
      viewCount: notes.viewCount,
      createdAt: notes.createdAt,
      publishedAt: notes.publishedAt,
    })
    .from(notes)
    .where(and(...conditions))
    .orderBy(desc(notes.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize)

  const notesData = items.map((item) => ({
    ...item,
    createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
    publishedAt: item.publishedAt ? new Date(item.publishedAt) : null,
  }))

  // Group by date (day)
  const groups = new Map<string, ActivityGroup>()

  for (const note of notesData) {
    const date = new Date(note.createdAt)
    const dateKey = date.toISOString().split("T")[0] // YYYY-MM-DD

    if (!groups.has(dateKey)) {
      groups.set(dateKey, {
        date,
        label: new Intl.DateTimeFormat("en", {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        }).format(date),
        notes: [],
      })
    }

    groups.get(dateKey)!.notes.push(note)
  }

  // Sort groups by date descending (newest first)
  const sortedGroups = Array.from(groups.values()).sort(
    (a, b) => b.date.getTime() - a.date.getTime()
  )

  const totalNotes = notesData.length

  return {
    groups: sortedGroups,
    page,
    pageSize,
    totalCount: Number(totalCount),
    totalPages: Math.max(1, Math.ceil(Number(totalCount) / pageSize)),
    totalNotes,
  }
}

export async function getUserActivitySubjects(): Promise<string[]> {
  const currentUser = await getCurrentUser()

  if (!currentUser) return []

  const rows = await db
    .selectDistinct({ subject: notes.subject })
    .from(notes)
    .where(
      and(
        eq(notes.contributorId, currentUser.id),
        sql`${notes.status} <> 'REMOVED'`
      )
    )
    .orderBy(asc(notes.subject))

  return rows.map((row) => row.subject).filter(Boolean)
}

/**
 * Returns all user notes (unpaginated) for analytics and charts.
 * Used by Activity page for breakdowns, heatmaps, and top notes.
 */
export async function getAllUserActivityNotes(
  year: ActivityYear = DEFAULT_ACTIVITY_YEAR
): Promise<UserActivityNote[]> {
  const currentUser = await getCurrentUser()

  if (!currentUser) return []

  const start = new Date(Date.UTC(year, 0, 1))
  const end = new Date(Date.UTC(year + 1, 0, 1))

  const items = await db
    .select({
      id: notes.id,
      slug: notes.slug,
      title: notes.title,
      description: notes.description,
      subject: notes.subject,
      category: notes.category,
      educationLevel: notes.educationLevel,
      course: notes.course,
      grade: notes.grade,
      topic: notes.topic,
      academicYear: notes.academicYear,
      status: notes.status,
      tags: notes.tags,
      downloadCount: notes.downloadCount,
      viewCount: notes.viewCount,
      fileSizeBytes: notes.fileSizeBytes,
      pageCount: notes.pageCount,
      createdAt: notes.createdAt,
      publishedAt: notes.publishedAt,
      rejectionReason: notes.rejectionReason,
    })
    .from(notes)
    .where(
      and(
        eq(notes.contributorId, currentUser.id),
        sql`${notes.status} <> 'REMOVED'`,
        gte(notes.createdAt, start),
        lt(notes.createdAt, end)
      )
    )
    .orderBy(desc(notes.createdAt))

  return items.map((item) => ({
    ...item,
    createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
    publishedAt: item.publishedAt ? new Date(item.publishedAt) : null,
    tags: item.tags ?? null,
    bookmarked: false,
  }))
}
