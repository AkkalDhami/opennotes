import { Metadata } from "next"
import { redirect } from "next/navigation"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import { DashboardStats } from "@/components/profile/dashboard-stats"
import { DashboardQuickActions } from "@/components/profile/dashboard-quick-actions"
import { DashboardRecentNotes } from "@/components/profile/dashboard-recent-notes"
import { DashboardSavedNotes } from "@/components/profile/dashboard-saved-notes"
import { ContributionErrorState } from "@/components/contributions/contribution-error-state"
import { getUserDashboard } from "@/lib/user/get-dashboard"
import { PageHeader } from "@/components/shared/page-header"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { Button } from "@/components/ui/button"
import { extractFirstName, getGreeting } from "@/utils/greeting"
import { APP_NAME } from "@/constants/app.constants"
import { ContributorProfileCta } from "@/components/contributors/contributor-profile-cta"
import { Suspense } from "react"
import { ContributorActivitySkeleton } from "@/components/contributors/contributor-profile-skeleton"
import { ContributorActivity } from "@/components/contributors/contributor-activity"
import { ContributorRecentActivitySection } from "@/components/contributors/contributor-profile"
import { ContributionOverviewChart } from "@/components/contributors/contribution-overview-chart"
import { parseActivityYear } from "@/constants/activity.constants"

export const metadata: Metadata = {
  title: "Overview",
  description: `See your notes, downloads, views, and saved activity on ${APP_NAME}.`,
}

export default async function ProfileDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string | string[] }>
}) {
  const year = parseActivityYear((await searchParams).year)
  let dashboard
  let loadError = false

  try {
    dashboard = await getUserDashboard(year)
  } catch {
    loadError = true
    dashboard = null
  }

  if (!loadError && !dashboard) {
    redirect("/signin")
  }

  const greeting = dashboard
    ? getGreeting(dashboard.profile.name)
    : "Welcome back"

  return (
    <DashboardContainer>
      <PageHeader
        title={greeting}
        highlight={extractFirstName(dashboard?.profile.name || "")}
        description="See your activity, saved notes, and contributions at a glance."
      >
        <Button
          variant="outline"
          nativeButton={false}
          render={
            <Link href="/" target="_blank" className="gap-2">
              View platform
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={16}
                color="currentColor"
                strokeWidth={2}
                className="size-4"
              />
            </Link>
          }
        />
      </PageHeader>

      {loadError || !dashboard ? (
        <ContributionErrorState />
      ) : (
        <>
          <DashboardStats stats={dashboard.stats} />
          <Suspense fallback={<ContributorActivitySkeleton />}>
            <ContributorActivity activity={dashboard.activity} />
          </Suspense>

          <Suspense fallback={<ContributorActivitySkeleton />}>
            <ContributionOverviewChart data={dashboard.chartData} year={year} />
          </Suspense>
          <DashboardRecentNotes notes={dashboard.recentNotes} />
          <DashboardSavedNotes
            notes={dashboard.savedNotes}
            total={dashboard.stats.savedNotes}
          />

          <DashboardQuickActions />
          <Suspense fallback={<ContributorActivitySkeleton />}>
            <ContributorRecentActivitySection
              activities={dashboard.recentActivities}
            />
          </Suspense>
        </>
      )}

      <ContributorProfileCta href="/profile/contribute" className="mt-8" />
    </DashboardContainer>
  )
}
