import { PageHeader } from "@/components/shared/page-header"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { APP_NAME } from "@/constants/app.constants"
import { Metadata } from "next"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { FileUploadIcon } from "@hugeicons/core-free-icons"

import { ProfileContributions } from "@/components/profile/profile-contributions"
import { ProfileStats } from "@/components/profile/profile-stats"
import { ContributionErrorState } from "@/components/contributions/contribution-error-state"
import { Button } from "@/components/ui/button"
import {
  getUserContributionFilterOptions,
  getUserContributionStats,
  getUserContributions,
} from "@/lib/user/get-contributions"
import {
  parseNotesView,
  parseParam,
  parseSort,
  parseStatus,
} from "@/lib/user/parse-contribution-filters"
import { ContributorProfileCta } from "@/components/contributors/contributor-profile-cta"

export const metadata: Metadata = {
  title: "Contributions",
  description: `Track your shared notes and see the impact of your contributions on ${APP_NAME}.`,
}

export default async function page(props: PageProps<"/profile/contributions">) {
  const params = await props.searchParams

  const filters = {
    search: parseParam(params.search),
    status: parseStatus(parseParam(params.status)),
    subject: parseParam(params.subject),
    level: parseParam(params.level),
    course: parseParam(params.course),
    sort: parseSort(parseParam(params.sort)),
    page: Number(parseParam(params.page)) || 1,
  }
  const view = parseNotesView(parseParam(params.view))

  let contributionsResult
  let filterOptions
  let contributionStats
  let loadError = false

  try {
    const [result, options, stats] = await Promise.all([
      getUserContributions(filters),
      getUserContributionFilterOptions(),
      getUserContributionStats(),
    ])
    contributionsResult = result
    filterOptions = options
    contributionStats = stats
  } catch {
    loadError = true
    contributionsResult = {
      items: [],
      page: 1,
      pageSize: 20,
      totalCount: 0,
      totalPages: 0,
    }
    filterOptions = { subjectOptions: [], levelOptions: [], courseOptions: [] }
    contributionStats = {
      total: 0,
      published: 0,
      pendingReview: 0,
      rejected: 0,
      draft: 0,
      removed: 0,
      totalDownloads: 0,
      totalViews: 0,
    }
  }

  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.status !== "ALL" ||
    Boolean(filters.subject) ||
    Boolean(filters.level) ||
    Boolean(filters.course) ||
    filters.sort !== "newest"

  return (
    <DashboardContainer>
      <PageHeader
        title="My Contributions"
        highlight="Contributions"
        description="Track your contributions and see how your notes help others."
      >
        <Button
          nativeButton={false}
          className="gap-2 hidden"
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

      {loadError ? (
        <ContributionErrorState />
      ) : (
        <div className="space-y-6">
          <ProfileStats stats={contributionStats} />
          <ProfileContributions
            result={contributionsResult}
            hasActiveFilters={hasActiveFilters}
            view={view}
            filterOptions={filterOptions}
          />
        </div>
      )}

      <ContributorProfileCta href="/profile/contribute" className="mt-8" />
    </DashboardContainer>
  )
}
