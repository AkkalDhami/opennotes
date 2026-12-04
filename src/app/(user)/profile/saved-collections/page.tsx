import { HugeiconsIcon } from "@hugeicons/react"
import { Folder01Icon, Search01Icon } from "@hugeicons/core-free-icons"
import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { ContributorProfileCta } from "@/components/contributors/contributor-profile-cta"
import { CollectionCard } from "@/components/collections/collection-card"
import { CollectionPagination } from "@/components/collections/collection-pagination"
import { CollectionSaveButton } from "@/components/collections/collection-save-button"
import {
  CollectionSearch,
  CollectionSort,
} from "@/components/collections/collection-search"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { Skeleton } from "@/components/ui/skeleton"
import { CollectionGridSkeleton } from "@/components/user/collections/collection-grid-skeleton"
import { CollectionViewSwitcher } from "@/components/user/collections/collection-view-switcher"
import type { CollectionViewOption } from "@/components/user/collections/collection-view-switcher"
import {
  PublicCollectionTree,
  type CollectionTreeViewNode,
} from "@/components/collections/public-collection-tree"
import { APP_NAME } from "@/constants/app.constants"
import {
  getSavedCollections,
  type SortKey,
} from "@/lib/collections/collections-queries"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { buildCollectionSharePath } from "@/lib/user/collection-share"
import { parseParam } from "@/lib/user/parse-contribution-filters"

export const metadata: Metadata = {
  title: "Saved Collections",
  description: `Access collections you saved from other contributors on ${APP_NAME}.`,
}

const COLLECTION_SORT_KEYS: SortKey[] = [
  "recent",
  "saved",
  "viewed",
  "downloaded",
  "notes",
  "updated",
  "az",
]

type SavedCollectionItem = Awaited<
  ReturnType<typeof getSavedCollections>
>["items"][number]

type SavedCollectionTreeNode = CollectionTreeViewNode & {
  parentId: string | null
  children: SavedCollectionTreeNode[]
}

function buildSavedCollectionTree(
  items: SavedCollectionItem[]
): CollectionTreeViewNode[] {
  const nodes: SavedCollectionTreeNode[] = items.map((item) => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
    description: item.description,
    noteCount: item.noteCount,
    parentId: item.parentId,
    children: [],
  }))
  const nodesById = new Map(nodes.map((node) => [node.id, node]))
  const roots: SavedCollectionTreeNode[] = []

  for (const node of nodes) {
    let ancestorId = node.parentId
    const visited = new Set([node.id])
    let hasCycle = false

    while (ancestorId) {
      if (visited.has(ancestorId)) {
        hasCycle = true
        break
      }
      visited.add(ancestorId)
      ancestorId = nodesById.get(ancestorId)?.parentId ?? null
    }

    const parent = node.parentId ? nodesById.get(node.parentId) : undefined
    if (parent && !hasCycle) parent.children.push(node)
    else roots.push(node)
  }

  return roots
}

function parseCollectionSort(value: string | undefined): SortKey {
  return COLLECTION_SORT_KEYS.find((sort) => sort === value) ?? "recent"
}

async function SavedCollectionsContent({
  userId,
  query,
  sort,
  page,
  view,
}: {
  userId: string
  query?: string
  sort: SortKey
  page: number
  view: CollectionViewOption
}) {
  const { items, total, totalPages } = await getSavedCollections({
    userId,
    q: query,
    sort,
    page,
  })

  if (items.length === 0) {
    const filtered = Boolean(query) || page > 1

    return (
      <section className="mx-auto flex h-full flex-col items-center gap-3 px-6 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <HugeiconsIcon
            icon={filtered ? Search01Icon : Folder01Icon}
            size={22}
            color="currentColor"
            strokeWidth={2}
          />
        </span>
        <h2 className="text-2xl">
          {filtered
            ? "No saved collections found."
            : "No saved collections yet."}
        </h2>
        <p className="text-sm text-muted-foreground">
          {filtered
            ? "Try a different search or return to your saved collections."
            : "Save a public collection to keep it close and revisit it later."}
        </p>
        <Button
          nativeButton={false}
          render={
            <Link
              href={filtered ? "/profile/saved-collections" : "/collections"}
            >
              {filtered ? "View all saved collections" : "Explore collections"}
            </Link>
          }
        />
      </section>
    )
  }

  return (
    <>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {total.toLocaleString("en-US")} saved collection
        {total === 1 ? "" : "s"}
        {totalPages > 1 && ` · page ${page} of ${totalPages}`}
      </p>

      {view === "tree" ? (
        <div className="mt-4">
          <PublicCollectionTree
            nodes={buildSavedCollectionTree(items)}
            showSaveButtons
            label="Saved collections"
          />
        </div>
      ) : (
        <div
          className={
            view === "list"
              ? "mt-4 border-b"
              : "mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {items.map((collection, index) => (
            <CollectionCard
              key={collection.id}
              c={collection}
              index={index}
              href={buildCollectionSharePath(collection)}
              view={view}
              action={
                <CollectionSaveButton
                  collectionId={collection.id}
                  initialSaved
                  compact
                />
              }
            />
          ))}
        </div>
      )}

      <CollectionPagination
        page={page}
        totalPages={totalPages}
        basePath="/profile/saved-collections"
        params={{
          q: query,
          sort: sort === "recent" ? undefined : sort,
          view: view === "grid" ? undefined : view,
        }}
      />
    </>
  )
}

export default async function SavedCollectionsPage(
  props: PageProps<"/profile/saved-collections">
) {
  const searchParams = await props.searchParams
  const user = await getCurrentUser()

  if (!user) {
    redirect("/signin?next=/profile/saved-collections")
  }

  const query = parseParam(searchParams.q)?.trim() || undefined
  const sort = parseCollectionSort(parseParam(searchParams.sort))
  const requestedPage = Number.parseInt(
    parseParam(searchParams.page) ?? "1",
    10
  )
  const page =
    Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  const requestedView = parseParam(searchParams.view)
  const view: CollectionViewOption =
    requestedView === "list" || requestedView === "tree"
      ? requestedView
      : "grid"

  return (
    <DashboardContainer>
      <PageHeader
        title="Saved Collections"
        highlight="Saved Collections"
        description="Revisit public collections you saved from the community."
      />

      <div className="space-y-4">
        <Suspense fallback={<Skeleton className="h-14 w-full rounded-lg" />}>
          <CollectionSearch basePath="/profile/saved-collections" />
        </Suspense>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Suspense>
            <CollectionSort />
          </Suspense>
          <CollectionViewSwitcher value={view} className="shrink-0" />
        </div>
      </div>

      <Suspense fallback={<CollectionGridSkeleton />}>
        <SavedCollectionsContent
          userId={user.id}
          query={query}
          sort={sort}
          page={page}
          view={view}
        />
      </Suspense>

      <ContributorProfileCta href="/profile/contribute" className="mt-8" />
    </DashboardContainer>
  )
}
