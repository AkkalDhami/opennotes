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
  params,
}: {
  statsPromise: Promise<ContributorStats>
  topContributorsPromise: Promise<ContributorRanking[]>
  params: ContributorSearchParams
}) {
  const [stats, currentUser] = await Promise.all([
    statsPromise,
    getCurrentUser(),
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

      <Suspense fallback={<AllContributorsSectionFallback />}>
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
      <Skeleton className="h-9 w-64 max-w-full" />
      <Skeleton className="h-5 w-full max-w-md" />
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
      <AllContributorsSectionFallback />
    </div>
  )
}

export default async function ContributorsPage({
  searchParams,
}: ContributorsPageProps) {
  const params = await searchParams
  const statsPromise = getContributorStats()
  const topContributorsPromise = getContributorsRanking(5)

  return (
    <section className="space-y-6">
      <Suspense fallback={<ContributorsDirectoryFallback />}>
        <ContributorsDirectory
          statsPromise={statsPromise}
          topContributorsPromise={topContributorsPromise}
          params={params}
        />
      </Suspense>

      <Suspense fallback={<ContributorsStatsFallback />}>
        <ContributorsStatsContent statsPromise={statsPromise} />
      </Suspense>

      <ContributorMedalShowcase minimal />
    </section>
  )
}
