import {
  CollectionCard,
  type CollectionView,
} from "@/components/collections/collection-card"
import { Reveal } from "@/components/shared/reveal"
import { CollectionViewSwitcher } from "@/components/user/collections/collection-view-switcher"
import { buildCollectionSharePath } from "@/lib/user/collection-share"
import type { PublicCollection } from "@/types/contributor"
import { ContributorEmptyState } from "./contributor-empty-state"
import { SubHeading } from "@/components/ui/sub-heading"

interface ContributorCollectionsProps {
  collections: PublicCollection[]
  isOwner: boolean
  view: CollectionView
}

function flattenCollections(
  collections: PublicCollection[],
  result: PublicCollection[] = []
): PublicCollection[] {
  for (const collection of collections) {
    result.push(collection)
    if (collection.children?.length) {
      flattenCollections(collection.children, result)
    }
  }
  return result
}

export function ContributorCollections({
  collections,
  isOwner,
  view,
}: ContributorCollectionsProps) {
  const items = flattenCollections(collections)

  return (
    <section
      aria-labelledby="contributor-collections-heading"
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <SubHeading as="h3" id="contributor-collections-heading">
            Collections
          </SubHeading>
          <SubHeading>
            Public collections curated by this contributor.
          </SubHeading>
        </div>
        {items.length > 0 && (
          <CollectionViewSwitcher
            value={view}
            views={["grid", "list"]}
            label="Collections layout"
            className="shrink-0"
          />
        )}
      </div>

      {items.length === 0 ? (
        <ContributorEmptyState
          message="No public collections yet."
          description={
            isOwner ? "Your public collections will appear here." : undefined
          }
        />
      ) : (
        <div
          className={
            view === "list"
              ? "border-b"
              : "grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {items.map((collection, index) =>
            view === "list" ? (
              <CollectionCard
                key={collection.id}
                c={collection}
                href={buildCollectionSharePath(collection)}
                view="list"
                index={index}
                reveal
              />
            ) : (
              <Reveal
                key={collection.id}
                className="h-full"
                amount={0.2}
                delay={Math.min(index, 5) * 0.06}
              >
                <CollectionCard
                  c={collection}
                  href={buildCollectionSharePath(collection)}
                  view="grid"
                  reveal={false}
                />
              </Reveal>
            )
          )}
        </div>
      )}
    </section>
  )
}
