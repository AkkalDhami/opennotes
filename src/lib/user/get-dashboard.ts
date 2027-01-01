import "server-only"

import { getCurrentUser } from "@/lib/auth/get-current-user"
import { getLibraryStats } from "@/lib/user/collection-queries"
import {
  getUserContributions,
  getUserContributionStats,
} from "@/lib/user/get-contributions"
import { getCurrentUserProfile } from "@/lib/user/get-profile"
import { getSavedNotes } from "@/lib/user/saved-notes"
import { ContributionListItem, ContributionStats } from "@/types/contribution"
import { ProfileData } from "@/types/profile"
import { PublicNote } from "@/types/note"
import {
  ContributionActivity,
  ContributorChartMonth,
} from "@/types/contributor"
import { getContributorInsights } from "@/lib/contributors/queries"
import {
  DEFAULT_ACTIVITY_YEAR,
  type ActivityYear,
} from "@/constants/activity.constants"
import {
  ContributorRecentActivity,
  getContributorRecentActivity,
} from "@/lib/admin/contributors"

const RECENT_NOTES_LIMIT = 5
const RECENT_SAVED_LIMIT = 4

export interface UserDashboardStats extends ContributionStats {
  savedNotes: number
  collections: number
}

export interface UserDashboardData {
  profile: ProfileData
  stats: UserDashboardStats
  recentNotes: ContributionListItem[]
  savedNotes: PublicNote[]
  activity: ContributionActivity
  recentActivities: ContributorRecentActivity[]
  chartData: ContributorChartMonth[]
}

export async function getUserDashboard(
  year: ActivityYear = DEFAULT_ACTIVITY_YEAR
): Promise<UserDashboardData | null> {
  const currentUser = await getCurrentUser()

  if (!currentUser) {
    return null
  }

  const [
    profile,
    contributionStats,
    contributions,
    saved,
    libraryStats,
    activityData,
    recentActivities,
  ] = await Promise.all([
    getCurrentUserProfile(),
    getUserContributionStats(),
    getUserContributions({ sort: "newest", page: 1 }),
    getSavedNotes({ userId: currentUser.id, page: 1 }),
    getLibraryStats(currentUser.id),
    getContributorInsights(currentUser.id, year),
    getContributorRecentActivity(currentUser.id),
  ])

  if (!profile) {
    return null
  }

  return {
    profile,
    stats: {
      ...contributionStats,
      savedNotes: saved.total,
      collections: libraryStats.collectionCount,
    },
    recentNotes: contributions.items.slice(0, RECENT_NOTES_LIMIT),
    savedNotes: saved.notes.slice(0, RECENT_SAVED_LIMIT),
    activity: activityData.activity,
    chartData: activityData.chartData,
    recentActivities,
  }
}
