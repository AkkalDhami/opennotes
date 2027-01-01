import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft02Icon } from "@hugeicons/core-free-icons"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ContributorProfile } from "@/components/contributors/contributor-profile"
import { APP_NAME } from "@/constants/app.constants"
import { getPublicContributorByUsername } from "@/lib/contributors/queries"
import { absoluteUrl } from "@/lib/seo"
import type { NoteSort } from "@/types/contributor"
import { parseActivityYear } from "@/constants/activity.constants"

interface ContributorPageProps {
  params: Promise<{ username: string }>
  searchParams: Promise<{
    page?: string | string[]
    sort?: string | string[]
    year?: string | string[]
  }>
}

type SearchParam = string | string[] | undefined

const VALID_SORTS: readonly NoteSort[] = [
  "newest",
  "oldest",
  "most_downloaded",
  "most_viewed",
]

function getSearchParamValue(value: SearchParam): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

function parseSort(value: SearchParam): NoteSort {
  const sort = getSearchParamValue(value)
  return VALID_SORTS.find((option) => option === sort) ?? "newest"
}

function parsePage(value: SearchParam): number {
  const parsed = Number(getSearchParamValue(value))
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 1
}

export async function generateMetadata({
  params,
}: ContributorPageProps): Promise<Metadata> {
  const { username } = await params

  const contributor = await getPublicContributorByUsername(username)

  if (!contributor) {
    return {
      title: "Contributor Not Found",
      robots: {
        index: false,
        follow: false,
      },
    }
  }

  const title = `${contributor.name} (@${contributor.username}) — ${APP_NAME} Contributor`

  const description =
    contributor.bio ||
    `${contributor.name} has shared educational notes and study materials with the ${APP_NAME} learning community.`

  return {
    title,
    description,

    alternates: {
      canonical: absoluteUrl(`/contributors/${contributor.username}`),
    },

    openGraph: {
      type: "profile",
      title,
      description,
      url: absoluteUrl(`/contributors/${contributor.username}`),
      locale: "en_US",
      images: [absoluteUrl(contributor.avatarUrl || "/og-image.png")],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteUrl(contributor.avatarUrl || "/og-image.png")],
    },
  }
}

export default async function ContributorPage({
  params,
  searchParams,
}: ContributorPageProps) {
  const [{ username }, query] = await Promise.all([params, searchParams])
  const contributor = await getPublicContributorByUsername(username)

  if (!contributor) {
    notFound()
  }

  const page = parsePage(query.page)
  const sort = parseSort(query.sort)
  const year = parseActivityYear(query.year)
  const profileUrl = absoluteUrl(`/contributors/${contributor.username}`)

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type":
          contributor.type === "ORGANIZATION" ? "Organization" : "Person",
        "@id": `${profileUrl}#profile`,
        name: contributor.name,
        alternateName: `@${contributor.username}`,
        url: profileUrl,
        description: contributor.bio || undefined,
        image: contributor.avatarUrl
          ? absoluteUrl(contributor.avatarUrl)
          : undefined,
        sameAs:
          contributor.socialLinks.length > 0
            ? contributor.socialLinks.map((link) => link.url)
            : undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: APP_NAME,
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Contributors",
            item: absoluteUrl("/contributors"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: contributor.name,
            item: profileUrl,
          },
        ],
      },
    ],
  }

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Link
        href="/contributors"
        className={cn(
          buttonVariants({ variant: "secondary", size: "sm" }),
          "mb-8 w-fit gap-2"
        )}
      >
        <HugeiconsIcon
          icon={ArrowLeft02Icon}
          size={18}
          color="currentColor"
          strokeWidth={1.8}
        />
        All Contributors
      </Link>

      <ContributorProfile
        contributor={contributor}
        currentPage={page}
        currentSort={sort}
        year={year}
      />
    </div>
  )
}
