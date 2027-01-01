import { Suspense } from "react"
import Link from "next/link"

import { BadgeGrid } from "@/components/badge/badge-grid"
import { ContributionStats } from "@/components/contributions/contribution-stats"
import { Badge, badgeVariants } from "@/components/ui/badge"
import { Signature } from "@/components/ui/signature"
import {
  getContributorRecentActivity,
  type ContributorRecentActivity,
} from "@/lib/admin/contributors"
import { BADGE_DEFINITIONS } from "@/lib/contributors/badge-definitions"
import { getContributorPageDataPromises } from "@/lib/contributors/queries"
import { cn } from "@/lib/utils"
import type {
  ContributionActivity,
  ContributorPageDataPromises,
  ContributorProfile as ContributorProfileType,
  NoteSort,
} from "@/types/contributor"

import { ContributorAbout } from "./contributor-about"
import { ContributorActivity } from "./contributor-activity"
import { ContributorContentTabs } from "./contributor-content-tabs"
import { ContributionOverviewChart } from "./contribution-overview-chart"
import { ContributorHero } from "./contributor-hero"
import { ContributorProfileCta } from "./contributor-profile-cta"
import { ContributorSocialLinks } from "./contributor-social-links"
import { ContributorStats as ContributorStatsSection } from "./contributor-stats"
import {
  ContributorActivitySkeleton,
  ContributorBadgesSkeleton,
  ContributorContentSkeleton,
  ContributorCtaSkeleton,
  ContributorOverviewSkeleton,
  ContributorStatsSkeleton,
  ContributorSubjectsSkeleton,
} from "./contributor-profile-skeleton"
import { formatDate } from "@/utils/format-date"
import { getSubjectName } from "@/utils/get-edu-name"
import { SubHeading } from "@/components/ui/sub-heading"
import { VariantProps } from "class-variance-authority"
import {
  DEFAULT_ACTIVITY_YEAR,
  type ActivityYear,
} from "@/constants/activity.constants"

interface ContributorProfileProps {
  contributor: ContributorProfileType
  currentPage: number
  currentSort: NoteSort
  year?: ActivityYear
  showCta?: boolean
  className?: string
}

async function StreamedContributorStats({
  data,
}: {
  data: ContributorPageDataPromises
}) {
  const [stats, rank] = await Promise.all([data.stats, data.rank])

  return <ContributorStatsSection stats={stats} rank={rank} />
}

async function StreamedContributionOverview({
  data,
  year,
}: {
  data: ContributorPageDataPromises
  year: ActivityYear
}) {
  const [chartData, stats, rank] = await Promise.all([
    data.chartData,
    data.stats,
    data.rank,
  ])

  return (
    <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <ContributionOverviewChart data={chartData} year={year} />
      <ContributionStats
        data={{
          publishedNotes: stats.notesCount,
          downloads: stats.downloadsCount,
          views: stats.viewsCount,
          bookmarks: rank.bookmarks ?? 0,
        }}
      />
    </div>
  )
}

async function StreamedContributorActivity({
  data,
}: {
  data: ContributorPageDataPromises
}) {
  const activity: ContributionActivity = await data.activity

  return <ContributorActivity activity={activity} />
}

function getStatusVariant(
  status: string
): VariantProps<typeof badgeVariants>["variant"] {
  switch (status) {
    case "PUBLISHED":
      return "success"
    case "PENDING_REVIEW":
      return "warning"
    case "REJECTED":
      return "destructive"
    case "REMOVED":
      return "error"
    default:
      return "outline"
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "PUBLISHED":
      return "Published"
    case "PENDING_REVIEW":
      return "Pending review"
    case "REJECTED":
      return "Rejected"
    case "REMOVED":
      return "Removed"
    case "DRAFT":
      return "Draft"
    default:
      return status
  }
}

function getActivityText(status: string) {
  switch (status) {
    case "PUBLISHED":
      return "Published a note"
    case "PENDING_REVIEW":
      return "Submitted a note for review"
    case "REJECTED":
      return "Note was rejected"
    case "REMOVED":
      return "Note was removed"
    case "DRAFT":
      return "Created a draft"
    default:
      return "Updated a note"
  }
}

export function ContributorRecentActivitySection({
  activities,
}: {
  activities: ContributorRecentActivity[]
}) {
  return (
    <section aria-labelledby="contributor-recent-activity-heading">
      <div className="space-y-0">
        <SubHeading as="h3" id="contributor-recent-activity-heading">
          Recent Activity
        </SubHeading>
        <SubHeading>
          Your latest note submissions and review updates. Only you can see
          this.
        </SubHeading>
      </div>

      {activities.length === 0 ? (
        <div className="flex min-h-32 items-center justify-center text-sm text-muted-foreground">
          No recent activity.
        </div>
      ) : (
        <ol className="mt-6 space-y-5">
          {activities.map((activity, index) => {
            const activityDate =
              activity.status === "PUBLISHED"
                ? activity.publishedAt
                : activity.createdAt

            return (
              <li key={activity.id} className="relative flex gap-3">
                {index !== activities.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-5 -bottom-5 left-1.75 w-px bg-border"
                  />
                )}

                <span
                  aria-hidden="true"
                  className="relative z-10 mt-1 size-3.5 shrink-0 rounded-full border-2 border-primary bg-background"
                />

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      {getActivityText(activity.status)}
                    </p>
                    <Badge
                      variant={getStatusVariant(activity.status)}
                      className="text-xs"
                    >
                      {getStatusLabel(activity.status)}
                    </Badge>
                  </div>

                  <p
                    className="truncate text-sm text-muted-foreground"
                    title={activity.title}
                  >
                    {activity.title}
                  </p>

                  {activity.status === "REJECTED" &&
                    activity.rejectionReason && (
                      <p className="line-clamp-2 text-xs text-destructive">
                        {activity.rejectionReason}
                      </p>
                    )}

                  <time
                    dateTime={activityDate.toISOString()}
                    className="block text-xs text-muted-foreground"
                  >
                    {formatDate(activityDate)}
                  </time>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

async function StreamedContributorRecentActivity({
  data,
  contributor,
}: {
  data: ContributorPageDataPromises
  contributor: ContributorProfileType
}) {
  const isOwner = await data.isOwner
  if (!isOwner) return null

  const activities = await getContributorRecentActivity(contributor.userId)
  return <ContributorRecentActivitySection activities={activities} />
}

function ContributorBadges({
  earnedBadgeSlugs,
}: {
  earnedBadgeSlugs: string[]
}) {
  const earnedBadges = new Set(earnedBadgeSlugs)
  const earnedBadgeCount = BADGE_DEFINITIONS.filter((badge) =>
    earnedBadges.has(badge.slug)
  ).length
  const badgeProgress = Math.round(
    (earnedBadgeCount / BADGE_DEFINITIONS.length) * 100
  )

  return (
    <section
      aria-labelledby="contributor-badges-heading"
      className="flex min-w-0 flex-col gap-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2
            id="contributor-badges-heading"
            className="text-lg font-medium tracking-tight"
          >
            Badges
          </h2>
          <p className="text-sm text-muted-foreground">
            Earned milestones and achievements still to unlock.
          </p>
        </div>
        <div className="w-full sm:w-52">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs">
            <span className="text-muted-foreground">Collection progress</span>
            <span className="font-medium tabular-nums">
              {earnedBadgeCount} of {BADGE_DEFINITIONS.length} earned
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Badges earned"
            aria-valuemin={0}
            aria-valuemax={BADGE_DEFINITIONS.length}
            aria-valuenow={earnedBadgeCount}
            className="h-2 overflow-hidden bg-muted"
          >
            <div
              className="h-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${badgeProgress}%` }}
            />
          </div>
        </div>
      </div>

      <BadgeGrid earnedSlugs={earnedBadgeSlugs} showAll />
    </section>
  )
}

async function StreamedContributorBadges({
  data,
}: {
  data: ContributorPageDataPromises
}) {
  const earnedBadgeSlugs = await data.earnedBadgeSlugs

  return <ContributorBadges earnedBadgeSlugs={earnedBadgeSlugs} />
}

async function StreamedContributorContent({
  data,
  contributor,
  currentPage,
  currentSort,
}: {
  data: ContributorPageDataPromises
  contributor: ContributorProfileType
  currentPage: number
  currentSort: NoteSort
}) {
  const [notes, totalPages, collections, stats, isOwner] = await Promise.all([
    data.notes,
    data.totalPages,
    data.collections,
    data.stats,
    data.isOwner,
  ])

  return (
    <ContributorContentTabs
      notes={notes}
      notesCount={stats.notesCount}
      totalPages={totalPages}
      currentPage={currentPage}
      currentSort={currentSort}
      username={contributor.username}
      isOwner={isOwner}
      collections={collections}
    />
  )
}

function ContributorSubjects({ subjects }: { subjects: string[] }) {
  if (subjects.length === 0) return null

  return (
    <section
      aria-labelledby="contributor-subjects-heading"
      className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-6"
    >
      <div className="space-y-1">
        <h2
          id="contributor-subjects-heading"
          className="text-lg font-medium tracking-tight"
        >
          Subjects contributed
        </h2>
        <p className="text-sm text-muted-foreground">
          Explore more published notes in these subjects.
        </p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {subjects.map((subject) => (
          <li key={subject}>
            <Link
              href={`/notes?subject=${encodeURIComponent(subject)}`}
              className="inline-flex rounded-full border border-border/60 px-3 py-1.5 text-sm transition-colors hover:bg-accent"
            >
              {getSubjectName(subject)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

async function StreamedContributorSubjects({
  data,
}: {
  data: ContributorPageDataPromises
}) {
  const subjects = await data.subjects

  return <ContributorSubjects subjects={subjects} />
}

async function StreamedContributorCta({
  data,
}: {
  data: ContributorPageDataPromises
}) {
  const isOwner = await data.isOwner

  return (
    <ContributorProfileCta
      href={isOwner ? "/profile/contribute" : "/contribution"}
    />
  )
}

// Server Component by default (spec section 39/40). Only the pieces that
// need interactivity (dialogs, forms, graph tooltips, pagination controls)
// should be Client Components nested within these sections.
export function ContributorProfile({
  contributor,
  currentPage,
  currentSort,
  year = DEFAULT_ACTIVITY_YEAR,
  showCta = true,
  className,
}: ContributorProfileProps) {
  const data = getContributorPageDataPromises(contributor, {
    page: currentPage,
    sort: currentSort,
    year,
  })

  return (
    <div className={cn("flex flex-col gap-10", className)}>
      <div className="space-y-5">
        <ContributorHero
          contributor={contributor}
          rankPromise={data.rank}
          isOwnerPromise={data.isOwner}
        />

        <ContributorAbout contributor={contributor} />
        <ContributorSocialLinks
          links={contributor.socialLinks}
          contributorName={contributor.name}
        />
      </div>

      <Suspense fallback={<ContributorStatsSkeleton />}>
        <StreamedContributorStats data={data} />
      </Suspense>

      <Suspense fallback={<ContributorOverviewSkeleton />}>
        <StreamedContributionOverview data={data} year={year} />
      </Suspense>

      <Suspense fallback={<ContributorActivitySkeleton />}>
        <StreamedContributorActivity data={data} />
      </Suspense>

      <Suspense fallback={null}>
        <StreamedContributorRecentActivity
          data={data}
          contributor={contributor}
        />
      </Suspense>

      <Suspense fallback={<ContributorContentSkeleton />}>
        <StreamedContributorContent
          data={data}
          contributor={contributor}
          currentPage={currentPage}
          currentSort={currentSort}
        />
      </Suspense>

      <Suspense fallback={<ContributorSubjectsSkeleton />}>
        <StreamedContributorSubjects data={data} />
      </Suspense>

      <Suspense fallback={<ContributorBadgesSkeleton />}>
        <StreamedContributorBadges data={data} />
      </Suspense>

      <ContributorSocialLinks
        contributorName={contributor.name}
        links={contributor.socialLinks}
        minimal
      />

      {showCta && (
        <>
          <Suspense fallback={<ContributorCtaSkeleton />}>
            <StreamedContributorCta data={data} />
          </Suspense>
          <div className="flex justify-end opacity-70">
            <Signature
              text={`- ${contributor.name}`}
              fontSize={20}
              color="var(--color-primary)"
            />
          </div>
        </>
      )}
    </div>
  )
}
