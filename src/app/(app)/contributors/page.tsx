import { ContributorStatsSection } from "@/components/admin/contributors/contributor-stats"
import { ContributorsEmptyState } from "@/components/admin/contributors/contributors-empty-state"
import { TopContributors } from "@/components/admin/contributors/top-contributors"
import {
  AllContributorsSection,
  AllContributorsSectionFallback,
  type ContributorSearchParams,
} from "@/components/contributors/all-contributors-section"
import { getContributorStats, type ContributorStats } from "@/lib/admin/queries"
import type { Metadata } from "next"
import { ContributorMedalShowcase } from "@/components/shared/medal-showcase"
import {
  getContributorsRanking,
  type ContributorRanking,
} from "@/lib/contributors/contributors-ranking"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { Heading } from "@/components/ui/heading"
import { SubHeading } from "@/components/ui/sub-heading"
import { Highlight } from "@/components/ui/highlight"

export const metadata: Metadata = {
  title: `Contributors`,
  description:
    "Meet students, teachers, and contributors sharing educational notes and study materials with the learning community.",
  alternates: {
    canonical: "/contributors",
  },
}

interface ContributorsPageProps {
  searchParams: Promise<ContributorSearchParams>
}

async function TopContributorsContent({
  topContributorsPromise,
}: {
  topContributorsPromise: Promise<ContributorRanking[]>
}) {
  const topContributors = await topContributorsPromise

  if (topContributors.length === 0) return null

  return <TopContributors contributors={topContributors} showOpenSpot />
}

async function ContributorsDirectory({
  statsPromise,
  topContributorsPromise,
  paramsPromise,
}: {
  statsPromise: Promise<ContributorStats>
  topContributorsPromise: Promise<ContributorRanking[]>
  paramsPromise: Promise<ContributorSearchParams>
}) {
  const [stats, currentUser, params] = await Promise.all([
    statsPromise,
    getCurrentUser(),
    paramsPromise,
  ])

  const hasAnyContributors = stats.totalContributors > 0

  if (!hasAnyContributors) {
    return (
      <div className="mx-auto">
        <ContributorsEmptyState variant="no-contributors" />
      </div>
    )
  }

  return (
    <>
      <Suspense fallback={<TopContributorsFallback />}>
        <TopContributorsContent
          topContributorsPromise={topContributorsPromise}
        />
      </Suspense>

      <Suspense fallback={<AllContributorsSectionFallback showControls />}>
        <AllContributorsSection
          searchParams={params}
          title="Contributor"
          highlight="Leaderboard"
          description="Top learners sharing their knowledge. Climb the ranks by sharing your notes."
          currentUser={currentUser}
        />
      </Suspense>
    </>
  )
}

async function ContributorsStatsContent({
  statsPromise,
}: {
  statsPromise: Promise<ContributorStats>
}) {
  const stats = await statsPromise

  return <ContributorStatsSection stats={stats} />
}

function TopContributorsFallback() {
  return (
    <section className="space-y-6" aria-label="Loading top contributors">
      <div className="space-y-2">
        <Heading id="top-contributors-heading">
          Top{" "}
          <Highlight animate={false} color="var(--primary)" variant="outline">
            Contributors
          </Highlight>
        </Heading>
        <SubHeading>
          Celebrating the members who help make learning more accessible through
          shared knowledge.
        </SubHeading>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-52 w-full rounded-lg" />
        ))}
      </div>
    </section>
  )
}

function ContributorsStatsFallback() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <Skeleton key={index} className="h-20 w-full rounded-2xl" />
      ))}
    </div>
  )
}

function ContributorsDirectoryFallback() {
  return (
    <div className="space-y-10">
      <TopContributorsFallback />
      <AllContributorsSectionFallback showControls />
    </div>
  )
}

export default function ContributorsPage({
  searchParams,
}: ContributorsPageProps) {
  const statsPromise = getContributorStats()
  const topContributorsPromise = getContributorsRanking(5)

  return (
    <section className="space-y-6">
      <Suspense fallback={<ContributorsDirectoryFallback />}>
        <ContributorsDirectory
          statsPromise={statsPromise}
          topContributorsPromise={topContributorsPromise}
          paramsPromise={searchParams}
        />
      </Suspense>

      <Suspense fallback={<ContributorsStatsFallback />}>
        <ContributorsStatsContent statsPromise={statsPromise} />
      </Suspense>

      <ContributorMedalShowcase minimal />
    </section>
  )
}
