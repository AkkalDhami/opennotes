import type { Metadata, Route } from "next"
import Link from "next/link"
import { Suspense } from "react"
import {
  getCollectionFilterOptions,
  getPublicCollections,
  getSavedCollectionIds,
  type SortKey,
} from "@/lib/collections/collections-queries"
import {
  CollectionCard,
  type CollectionView,
} from "@/components/collections/collection-card"
import {
  CollectionSearch,
  CollectionSort,
} from "@/components/collections/collection-search"
import { CollectionFilters } from "@/components/collections/collection-filters"
import { CollectionPagination } from "@/components/collections/collection-pagination"
import { CollectionSaveButton } from "@/components/collections/collection-save-button"
import { Button } from "@/components/ui/button"
import { SubHeading } from "@/components/ui/sub-heading"
import { Heading } from "@/components/ui/heading"
import { APP_NAME } from "@/constants/app.constants"
import { Highlight } from "@/components/ui/highlight"
import { ContributorMedalShowcase } from "@/components/shared/medal-showcase"
import { CollectionViewSwitcher } from "@/components/user/collections/collection-view-switcher"
import { CollectionGridSkeleton } from "@/components/user/collections/collection-grid-skeleton"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { buildCollectionSharePath } from "@/lib/user/collection-share"
import { Skeleton } from "@/components/ui/skeleton"

type SP = {
  q?: string
  sort?: SortKey
  level?: string
  course?: string
  subject?: string
  creatorId?: string
  view?: CollectionView
  size?: string
  page?: string
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SP>
}): Promise<Metadata> {
  const sp = await searchParams
  const filtered = Object.entries(sp).some(([k, v]) => v && k !== "page")
  return {
    title: "Explore Collections",
    description:
      "Discover public collections of study notes organized by students and educators. Find resources by subject, course, education level.",
    alternates: { canonical: "/collections" },
    robots: filtered
      ? {
          index: false,
          follow: true,
        }
      : undefined, // keep faceted URLs out of the index
  }
}

async function CollectionFiltersContent({
  optionsPromise,
}: {
  optionsPromise: ReturnType<typeof getCollectionFilterOptions>
}) {
  const options = await optionsPromise

  return <CollectionFilters options={options} />
}

async function CollectionResultCount({
  collectionsPromise,
}: {
  collectionsPromise: ReturnType<typeof getPublicCollections>
}) {
  const { total, page, totalPages } = await collectionsPromise

  return (
    <p className="text-sm text-muted-foreground" aria-live="polite">
      Showing <strong className="font-medium">{total.toLocaleString()}</strong>{" "}
      public collection{total === 1 ? "" : "s"}
      {totalPages > 1 && ` · page ${page} of ${totalPages}`}
    </p>
  )
}

async function CollectionResults({
  collectionsPromise,
  userPromise,
  sp,
  view,
  filtered,
}: {
  collectionsPromise: ReturnType<typeof getPublicCollections>
  userPromise: ReturnType<typeof getCurrentUser>
  sp: SP
  view: CollectionView
  filtered: boolean
}) {
  const [{ items, page, totalPages }, user] = await Promise.all([
    collectionsPromise,
    userPromise,
  ])
  const savedCollectionIds = user
    ? await getSavedCollectionIds(
        user.id,
        items.map((collection) => collection.id)
      )
    : new Set<string>()

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-md space-y-4 py-24 text-center">
        <h2 className="font-serif text-2xl tracking-wider">
          {filtered ? "No collections found." : "No public collections yet."}
        </h2>
        <p className="text-muted-foreground">
          {filtered
            ? "Try a different search term or remove a filter."
            : "The community is still building the library. Be one of the first to organize useful notes for other students."}
        </p>
        <Button
          nativeButton={false}
          render={
            <Link href={(filtered ? "/collections" : "/contribution") as Route}>
              {filtered ? "Clear filters" : "Share your notes"}
            </Link>
          }
        />
      </section>
    )
  }

  return (
    <>
      <div
        className={
          view === "list"
            ? "mt-4 border-b"
            : "mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {items.map((collection) => (
          <CollectionCard
            key={collection.id}
            c={collection}
            href={buildCollectionSharePath(collection)}
            view={view}
            action={
              <CollectionSaveButton
                collectionId={collection.id}
                initialSaved={savedCollectionIds.has(collection.id)}
                compact
              />
            }
          />
        ))}
      </div>
      <CollectionPagination page={page} totalPages={totalPages} params={sp} />
    </>
  )
}

export default function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<SP>
}) {
  return (
    <section className="space-y-6">
      <div className="mb-6 space-y-2">
        <Heading>
          Study{" "}
          <Highlight animate={false} color="var(--primary)" variant="outline">
            Collections
          </Highlight>
        </Heading>
        <SubHeading>
          Find organized notes and study materials shared by the {APP_NAME}{" "}
          community.
        </SubHeading>
      </div>

      <Suspense
        fallback={<Skeleton className="h-12 w-full max-w-2xl rounded-lg" />}
      >
        <CollectionSearch />
      </Suspense>

      <Suspense fallback={null}>
        <CollectionsContent searchParams={searchParams} />
      </Suspense>

      <ContributorMedalShowcase minimal />
    </section>
  )
}

async function CollectionsContent({
  searchParams,
}: {
  searchParams: Promise<SP>
}) {
  const sp = await searchParams
  const collectionsPromise = getPublicCollections({
    ...sp,
    page: Number(sp.page) || 1,
    topLevelOnly: true,
  })
  const optionsPromise = getCollectionFilterOptions({ topLevelOnly: true })
  const userPromise = getCurrentUser()
  const view: CollectionView = sp.view === "list" ? "list" : "grid"
  const filtered = !!(
    sp.q ||
    sp.level ||
    sp.course ||
    sp.subject ||
    sp.creatorId ||
    sp.size
  )

  return (
    <>
      <div className="mt-6 space-y-4">
        <Suspense fallback={<Skeleton className="h-12 w-full rounded-lg" />}>
          <CollectionFiltersContent optionsPromise={optionsPromise} />
        </Suspense>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Suspense fallback={<Skeleton className="h-5 w-56" />}>
            <CollectionResultCount collectionsPromise={collectionsPromise} />
          </Suspense>
          <div className="flex flex-wrap items-center gap-2">
            <Suspense fallback={null}>
              <CollectionSort />
            </Suspense>
            <Suspense fallback={null}>
              <CollectionViewSwitcher
                views={["grid", "list"]}
                value={view}
                className="shrink-0"
              />
            </Suspense>
          </div>
        </div>
      </div>

      <Suspense fallback={<CollectionGridSkeleton />}>
        <CollectionResults
          collectionsPromise={collectionsPromise}
          userPromise={userPromise}
          sp={sp}
          view={view}
          filtered={filtered}
        />
      </Suspense>
    </>
  )
}
