import { PageHeader } from "@/components/shared/page-header"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { APP_NAME } from "@/constants/app.constants"
import { Metadata } from "next"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { FileUploadIcon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { ActivityStats } from "@/components/profile/activity-stats"
import { ActivityTimeline } from "@/components/profile/activity-timeline"
import { ActivityBreakdownChart } from "@/components/profile/activity-breakdown-chart"
import { ActivityHeatmap } from "@/components/profile/activity-heatmap"
import { ActivityTopNotes } from "@/components/profile/activity-top-notes"
import {
  getUserActivityStats,
  getUserMonthlyActivity,
  getUserActivityByDate,
  getAllUserActivityNotes,
  getUserScoreEvents,
} from "@/lib/user/get-user-activity"
import { parseStatus, parseParam } from "@/lib/user/parse-contribution-filters"
import { ContributorProfileCta } from "@/components/contributors/contributor-profile-cta"
import { ContributionOverviewChart } from "@/components/contributors/contribution-overview-chart"
import { ScoreEventTimeline } from "@/components/profile/score-event-timeline"
import type { ContributionStats } from "@/types/contribution"
import type { UserActivityFilters } from "@/lib/user/get-user-activity"
import { parseActivityYear } from "@/constants/activity.constants"

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>
}

export const metadata: Metadata = {
  title: "Activity",
  description: `Track your contributions, views, downloads, and activity timeline on ${APP_NAME}.`,
}

export default async function ActivityPage(props: PageProps) {
  const params = await props.searchParams
  const year = parseActivityYear(params.year)

  const filters: UserActivityFilters = {
    status: parseStatus(parseParam(params.status)),
    subject: parseParam(params.subject) || undefined,
    dateFilter:
      (parseParam(params.dateFilter) as UserActivityFilters["dateFilter"]) ||
      "all",
    dateValue: parseParam(params.dateValue) || undefined,
    page: Number(parseParam(params.page)) || 1,
    pageSize: 20,
  }

  const [stats, monthly, activityResult, allNotes, scoreEvents] =
    await Promise.all([
      getUserActivityStats(),
      getUserMonthlyActivity(year),
      getUserActivityByDate(filters),
      getAllUserActivityNotes(year),
      getUserScoreEvents(),
    ])

  const contributionStats: ContributionStats = {
    total: stats.totalNotes,
    published: stats.publishedNotes,
    pendingReview: stats.pendingNotes,
    rejected: stats.rejectedNotes,
    draft: stats.draftNotes,
    removed: 0,
    totalDownloads: stats.totalDownloads,
    totalViews: stats.totalViews,
  }

  return (
    <DashboardContainer>
      <PageHeader
        title="My Activity"
        description="Deep analytics: contribution patterns, engagement metrics, and performance insights."
        highlight="activity"
      >
        <Button
          nativeButton={false}
          className="hidden gap-2"
          render={
            <Link href="/profile/contribute">
              <HugeiconsIcon
                icon={FileUploadIcon}
                size={16}
                color="currentColor"
                strokeWidth={2}
                className="size-4"
              />
              Share notes
            </Link>
          }
        />
      </PageHeader>

      <div className="space-y-6">
        {/* Enhanced Stats with engagement metrics */}
        <ActivityStats stats={contributionStats} />
        <ScoreEventTimeline events={scoreEvents} />

        {/* Contribution Calendar Heatmap - distinct from Dashboard */}
        <ActivityHeatmap notes={allNotes} year={year} />

        {/* Subject Breakdown with detailed table */}
        <ActivityBreakdownChart notes={allNotes} />

        {/* Top Performing Notes with tabs */}
        <ActivityTopNotes notes={allNotes} />

        {/* Monthly Overview Chart */}
        <ContributionOverviewChart data={monthly} year={year} />

        {/* Detailed Timeline with Filters */}
        <ActivityTimeline
          groups={activityResult.groups}
          pagination={{
            page: activityResult.page,
            pageSize: activityResult.pageSize,
            totalCount: activityResult.totalCount,
            totalPages: activityResult.totalPages,
            totalNotes: activityResult.totalNotes,
          }}
          filters={filters}
        />
      </div>

      <ContributorProfileCta href="/profile/contribute" className="mt-8" />
    </DashboardContainer>
  )
}
