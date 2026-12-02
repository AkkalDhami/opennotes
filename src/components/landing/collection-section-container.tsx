import { Suspense } from "react"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import {
  getPublicCollections,
  getSavedCollectionIds,
} from "@/lib/collections/collections-queries"
import type { CollectionView } from "@/components/collections/collection-card"
import { CollectionSection } from "./collection-section"
import { CollectionGridSkeleton } from "@/components/user/collections/collection-grid-skeleton"

interface CollectionsSectionContainerProps {
  view?: CollectionView
}

async function CollectionsData({ view }: { view: CollectionView }) {
  const [{ items }, user] = await Promise.all([
    getPublicCollections({
      page: 1,
      sort: "recent",
    }),
    getCurrentUser(),
  ])

  const collectionItems = items.slice(0, 6)
  const collectionIds = collectionItems.map((c) => c.id)

  const savedCollectionIds = user
    ? await getSavedCollectionIds(user.id, collectionIds)
    : new Set<string>()

  return (
    <CollectionSection
      collections={collectionItems}
      view={view}
      savedCollectionIds={savedCollectionIds}
    />
  )
}

export function CollectionsSectionContainer({
  view = "grid",
}: CollectionsSectionContainerProps = {}) {
  return (
    <Suspense fallback={<CollectionGridSkeleton />}>
      <CollectionsData view={view} />
    </Suspense>
  )
}
