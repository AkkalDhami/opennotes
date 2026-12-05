import { ContributorPagination } from "@/components/admin/contributors/contributor-pagination"
import { ContributorSearch } from "@/components/admin/contributors/contributor-search"
import { ContributorSortSelect } from "@/components/admin/contributors/contributor-sort"
import { ContributorsEmptyState } from "@/components/admin/contributors/contributors-empty-state"
import { ContributorsTable } from "@/components/admin/contributors/contributors-table"
import { Heading } from "@/components/ui/heading"
import { Highlight } from "@/components/ui/highlight"
import { Skeleton } from "@/components/ui/skeleton"
import { SubHeading } from "@/components/ui/sub-heading"
import {
  CONTRIBUTORS_PER_PAGE,
  VALID_CONTRIBUTOR_SORTS,
  type ContributorSort,
  getContributors,
} from "@/lib/admin/queries"
import { cn } from "@/lib/utils"
import {
  ArrowRight02Icon,
  ArrowUpRight03Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Route } from "next"
import Link from "next/link"
import type { UserType } from "@/types/auth"
import { buttonVariants } from "@/components/ui/button"

type SearchParam = string | string[] | undefined

export interface ContributorSearchParams {
  search?: SearchParam
  sort?: SearchParam
  page?: SearchParam
}

interface AllContributorsSectionProps {
  searchParams: ContributorSearchParams
  basePath?: string
  className?: string
  title?: string
  highlight?: string
  description?: string
  currentUser?: Pick<UserType, "username"> | null
}

function getSearchParam(value: SearchParam): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export async function AllContributorsSection({
  searchParams,
  basePath = "/contributors",
  className,
  title = "Contributor",
  highlight = "Leaderboard",
  description = "Top learners sharing their knowledge. Climb the ranks by sharing your notes.",
  currentUser,
}: AllContributorsSectionProps) {
  const search = getSearchParam(searchParams.search)?.trim() || undefined
  const sortParam = getSearchParam(searchParams.sort)
  const sort = VALID_CONTRIBUTOR_SORTS.includes(sortParam as ContributorSort)
    ? (sortParam as ContributorSort)
    : "contributions"
  const pageParam = Number(getSearchParam(searchParams.page))
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 1

  const {
    contributors,
    totalPages,
    totalCount,
    page: currentPage,
  } = await getContributors({ search, sort, page })

  const path = basePath.replace(/\/$/, "") || "/"

  function buildHref(nextPage: number) {
    const params = new URLSearchParams()
    if (search) params.set("search", search)
    if (sort !== "contributions") params.set("sort", sort)
    if (nextPage > 1) params.set("page", String(nextPage))
    const query = params.toString()
    return query ? `${path}?${query}` : path
  }

  return (
    <section
      aria-labelledby="all-contributors-heading"
      className={cn("mt-10", className)}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Heading id="all-contributors-heading">
            {title}{" "}
            <Highlight animate={false} color="var(--primary)" variant="outline">
              {highlight}
            </Highlight>
          </Heading>
          <SubHeading>{description}</SubHeading>
        </div>

        {basePath === "/" ? (
          <Link
            href={"/contributors" as Route}
            className="group inline-flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            View all contributors
            <HugeiconsIcon
              icon={ArrowRight02Icon}
              size={24}
              color="currentColor"
              strokeWidth={2}
              className="size-4"
              aria-hidden="true"
            />
          </Link>
        ) : (
          <Link
            href={`/contributors/${currentUser?.username}`}
            className={cn(
              buttonVariants({
                variant: "outline",
              })
            )}
          >
            View Public Profile
            <HugeiconsIcon
              icon={ArrowUpRight03Icon}
              size={24}
              color="currentColor"
              strokeWidth={2}
              className="size-4"
              aria-hidden="true"
            />
          </Link>
        )}
      </div>

      {basePath !== "/" && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-between">
          <div className="flex-1">
            <ContributorSearch />
          </div>
          <ContributorSortSelect />
        </div>
      )}

      <div className="mt-6">
        {contributors.length === 0 ? (
          <ContributorsEmptyState variant="no-results" />
        ) : (
          <ContributorsTable
            contributors={contributors}
            startRank={(currentPage - 1) * CONTRIBUTORS_PER_PAGE + 1}
            currentUser={currentUser}
          />
        )}
      </div>

      {totalCount > 0 && (
        <div className="mt-10">
          <ContributorPagination
            page={currentPage}
            totalPages={totalPages}
            buildHref={buildHref}
          />
        </div>
      )}
    </section>
  )
}

export function AllContributorsSectionFallback({
  title = "Contributor",
  highlight = "Leaderboard",
  description = "Top learners sharing their knowledge. Climb the ranks by sharing your notes.",
  showControls = false,
}: {
  title?: string
  highlight?: string
  description?: string
  showControls?: boolean
} = {}) {
  return (
    <section
      className="mt-10"
      aria-label="Loading contributors"
      aria-busy="true"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Heading id="all-contributors-heading">
            {title}{" "}
            <Highlight animate={false} color="var(--primary)" variant="outline">
              {highlight}
            </Highlight>
          </Heading>
          <SubHeading>{description}</SubHeading>
        </div>
        {showControls && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <Skeleton className="h-10 flex-1 sm:w-64" />
            <Skeleton className="h-10 w-47.5" />
          </div>
        )}
      </div>
      <Skeleton className="mt-6 h-80 w-full rounded-lg" />
    </section>
  )
}
