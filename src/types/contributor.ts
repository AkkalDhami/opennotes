import type { PublicNote } from "@/types/note"
import type { SocialPlatform } from "@/validations/contributor"

export type { SocialPlatform } from "@/validations/contributor"

export type ContributorRole = "student" | "teacher" | "contributor"

export interface Contributor {
  id: string
  username: string
  name: string
  avatarUrl?: string | null
  role?: ContributorRole
  subject?: string | null
  notesCount: number
  verified?: boolean
}

export type ContributorType =
  "STUDENT" | "TEACHER" | "PROFESSIONAL" | "ORGANIZATION" | "INDEPENDENT"

export type InstitutionType = "SCHOOL" | "COLLEGE" | "UNIVERSITY" | "OTHER"

export interface SocialLink {
  platform: SocialPlatform
  url: string
}

/**
 * Public-safe contributor view. Profile fields are used when a
 * `contributor_profiles` row exists; legacy contributors fall back to the
 * public-safe subset of `users` fields.
 *
 * IMPORTANT: never widen this type to include private user fields
 * (email, password hash, session/refresh tokens, IP addresses, etc).
 * See spec section 43 "Public Data Rules".
 */
export interface ContributorProfile {
  id: string
  userId: string
  hasProfile: boolean

  // From users table — public-safe subset only.
  name: string
  username: string
  avatarUrl: string | null

  // From contributor_profiles table.
  type: ContributorType
  bio: string | null
  institutionName: string | null
  institutionType: InstitutionType | null
  department: string | null
  program: string | null
  designation: string | null
  socialLinks: SocialLink[]
  isVerified: boolean
  createdAt: string
  updatedAt: string
}

export interface ContributorStats {
  notesCount: number
  downloadsCount: number
  viewsCount: number
  collectionsCount: number
}

export interface ContributorRank {
  rank: number
  totalContributors?: number
  score?: number
  publishedNotes?: number
  downloads?: number
  views?: number
  bookmarks?: number
}

export type ContributionLevel = 0 | 1 | 2 | 3 | 4

export interface ContributionDay {
  date: string // ISO date, e.g. "2026-08-12"
  count: number
  level: ContributionLevel
}

export interface ContributionActivity {
  year: number
  days: ContributionDay[]
  totalContributions: number
  activeDays: number
  longestStreak: number
  rangeStart: string
  rangeEnd: string
}

export interface ContributorChartMonth {
  month: string
  publishedNotes: number
  contributionPoints: number
}

export type CollectionVisibility = "PUBLIC" | "PRIVATE"

export interface PublicCollection {
  id: string
  parentId: string | null
  name: string
  slug: string
  description: string | null
  visibility: CollectionVisibility
  noteCount: number
  downloads: number
  views: number
  saves: number
  childCollectionCount: number
  // Populated only with children that are themselves PUBLIC.
  // A PUBLIC parent never implies PUBLIC children — see spec section 19/44.
  children?: PublicCollection[]
}

export type NoteSort = "newest" | "oldest" | "most_downloaded" | "most_viewed"

export interface ContributorPublishedNotesResult {
  notes: PublicNote[]
  totalPages: number
}

export interface ContributorPageData {
  contributor: ContributorProfile
  isOwner: boolean
  stats: ContributorStats
  rank: ContributorRank
  activity: ContributionActivity
  chartData: ContributorChartMonth[]
  subjects: string[]
  earnedBadgeSlugs: string[]
  notes: PublicNote[]
  totalPages: number
  collections: PublicCollection[]
}

export type ContributorPageDataPromises = {
  [Key in keyof Omit<ContributorPageData, "contributor">]: Promise<
    ContributorPageData[Key]
  >
} & {
  contributor: ContributorProfile
}
