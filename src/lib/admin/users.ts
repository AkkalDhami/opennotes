import "server-only"

import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm"

import {
  accounts,
  contributorProfiles,
  db,
  loginEvents,
  notes,
  users,
} from "@/db"

export type UserRole = "USER" | "MODERATOR" | "ADMIN"

export interface AdminUser {
  id: string
  name: string | null
  username: string | null
  email: string
  emailVerified: boolean | null
  avatar: string | null
  role: UserRole
  createdAt: Date
}

export interface GetUsersParams {
  search?: string
  role?: UserRole
  verified?: boolean
  page?: number
  limit?: number
}

export interface GetUsersResult {
  users: AdminUser[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export const DEFAULT_USERS_PAGE_SIZE = 20

export interface AdminUserDetail extends AdminUser {
  providers: string[]
  contributorProfile: {
    type: string
    bio: string | null
    institutionName: string | null
    isVerified: boolean
  } | null
}

export interface AdminUserNote {
  id: string
  title: string
  subject: string
  status: string
  viewCount: number
  downloadCount: number
  createdAt: Date
}

export interface AdminUserLoginEvent {
  id: string
  provider: string
  device: string
  deviceDetail: string
  location: string | null
  createdAt: Date
}

export interface AdminUserStats {
  totalNotes: number
  publishedNotes: number
  pendingNotes: number
  totalDownloads: number
  totalViews: number
}

export async function getUsers({
  search,
  role,
  verified,
  page = 1,
  limit = DEFAULT_USERS_PAGE_SIZE,
}: GetUsersParams = {}): Promise<GetUsersResult> {
  const conditions = []

  const trimmedSearch = search?.trim()
  if (trimmedSearch) {
    const term = `%${trimmedSearch}%`
    conditions.push(
      or(
        ilike(users.name, term),
        ilike(users.username, term),
        ilike(users.email, term)
      )
    )
  }

  if (role) {
    conditions.push(eq(users.role, role))
  }

  if (verified !== undefined) {
    conditions.push(eq(users.emailVerified, verified))
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined

  const safePage = Math.max(1, Math.floor(page))
  const safeLimit = Math.max(1, Math.floor(limit))
  const offset = (safePage - 1) * safeLimit

  const [rows, totalRows] = await Promise.all([
    db
      .select({
        id: users.id,
        name: users.name,
        username: users.username,
        email: users.email,
        emailVerified: users.emailVerified,
        avatar: users.avatarUrl,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(where)
      .orderBy(desc(users.createdAt))
      .limit(safeLimit)
      .offset(offset),
    db.select({ value: count() }).from(users).where(where),
  ])

  const total = totalRows[0]?.value ?? 0

  return {
    users: rows,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  }
}

export async function getAdminUserDetails(username: string): Promise<{
  user: AdminUserDetail
  stats: AdminUserStats
  notes: AdminUserNote[]
  loginEvents: AdminUserLoginEvent[]
} | null> {
  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      email: users.email,
      emailVerified: users.emailVerified,
      avatar: users.avatarUrl,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.username, username))
    .limit(1)

  if (!user) return null

  const [providerRows, [profile], [stats], recentNotes, recentLogins] =
    await Promise.all([
      db
        .selectDistinct({ provider: accounts.provider })
        .from(accounts)
        .where(eq(accounts.userId, user.id)),
      db
        .select({
          type: contributorProfiles.type,
          bio: contributorProfiles.bio,
          institutionName: contributorProfiles.institutionName,
          isVerified: contributorProfiles.isVerified,
        })
        .from(contributorProfiles)
        .where(eq(contributorProfiles.userId, user.id))
        .limit(1),
      db
        .select({
          totalNotes: sql<number>`count(*)::int`,
          publishedNotes: sql<number>`count(*) filter (where ${notes.status} = 'PUBLISHED')::int`,
          pendingNotes: sql<number>`count(*) filter (where ${notes.status} = 'PENDING_REVIEW')::int`,
          totalDownloads: sql<number>`coalesce(sum(${notes.downloadCount}), 0)::int`,
          totalViews: sql<number>`coalesce(sum(${notes.viewCount}), 0)::int`,
        })
        .from(notes)
        .where(eq(notes.contributorId, user.id)),
      db
        .select({
          id: notes.id,
          title: notes.title,
          subject: notes.subject,
          status: notes.status,
          viewCount: notes.viewCount,
          downloadCount: notes.downloadCount,
          createdAt: notes.createdAt,
        })
        .from(notes)
        .where(eq(notes.contributorId, user.id))
        .orderBy(desc(notes.createdAt))
        .limit(12),
      db
        .select({
          id: loginEvents.id,
          provider: loginEvents.provider,
          device: loginEvents.device,
          deviceDetail: loginEvents.deviceDetail,
          location: loginEvents.location,
          createdAt: loginEvents.createdAt,
        })
        .from(loginEvents)
        .where(eq(loginEvents.userId, user.id))
        .orderBy(desc(loginEvents.createdAt))
        .limit(8),
    ])

  return {
    user: {
      ...user,
      providers: providerRows.map((row) => row.provider),
      contributorProfile: profile ?? null,
    },
    stats: stats ?? {
      totalNotes: 0,
      publishedNotes: 0,
      pendingNotes: 0,
      totalDownloads: 0,
      totalViews: 0,
    },
    notes: recentNotes,
    loginEvents: recentLogins,
  }
}
