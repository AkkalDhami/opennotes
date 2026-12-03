import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import type { Route } from "next"

import { ContributorProfile } from "@/components/contributors/contributor-profile"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { APP_NAME } from "@/constants/app.constants"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { getContributorByUserId } from "@/lib/contributors/queries"
import type { NoteSort } from "@/types/contributor"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

export const metadata: Metadata = {
  title: "Contributor Profile",
  description: `View and manage your contributor profile on ${APP_NAME}.`,
}

interface ContributorProfilePageProps {
  searchParams: Promise<{
    page?: string | string[]
    sort?: string | string[]
  }>
}

const VALID_SORTS: readonly NoteSort[] = [
  "newest",
  "oldest",
  "most_downloaded",
  "most_viewed",
]

function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value
  const page = Number(raw)
  return Number.isSafeInteger(page) && page > 0 ? page : 1
}

function parseSort(value: string | string[] | undefined): NoteSort {
  const raw = Array.isArray(value) ? value[0] : value
  return VALID_SORTS.find((sort) => sort === raw) ?? "newest"
}

export default async function ContributorProfilePage({
  searchParams,
}: ContributorProfilePageProps) {
  const [user, query] = await Promise.all([getCurrentUser(), searchParams])

  if (!user) redirect("/signin?next=/profile/profile")

  const contributor = await getContributorByUserId(user.id)
  if (!contributor) notFound()

  const page = parsePage(query.page)
  const sort = parseSort(query.sort)

  return (
    <DashboardContainer>
      <PageHeader
        title="Contributor Profile"
        highlight="profile"
        description="Manage your public profile, contribution activity, notes, and collections."
      >
        <Button
          nativeButton={false}
          variant="outline"
          render={
            <Link
              href={`/contributors/${contributor.username}` as Route}
              target="_blank"
            >
              View public profile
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

      <ContributorProfile
        contributor={contributor}
        currentPage={page}
        currentSort={sort}
        showCta={false}
      />
    </DashboardContainer>
  )
}
