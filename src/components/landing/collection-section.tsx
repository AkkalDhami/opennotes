"use client"

import { SectionHeader } from "@/components/shared/section-header"
import { Section } from "@/components/ui/section"
import {
  CollectionCard,
  type CollectionCardData,
  type CollectionView,
} from "@/components/collections/collection-card"
import { CollectionSaveButton } from "@/components/collections/collection-save-button"

type CollectionSectionProps = {
  collections: CollectionCardData[]
  view?: CollectionView
  savedCollectionIds: Set<string>
}

export function CollectionSection({
  collections,
  view = "grid",
  savedCollectionIds,
}: CollectionSectionProps) {
  return (
    <Section id="collections-section" aria-labelledby="collections-heading">
      <SectionHeader
        headingId="collections-heading"
        title="Study Collections"
        highlight="Collections"
        description="Find organized study materials shared by the community."
        viewAllHref="/collections"
        viewAllLabel="View all collections"
      />

      <div
        className={
          view === "list"
            ? "mt-8 border-b"
            : "mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        }
      >
        {collections.map((collection) => (
          <div key={collection.slug} className="h-full">
            <CollectionCard
              c={collection}
              view={view}
              action={
                <CollectionSaveButton
                  compact
                  collectionId={collection.id}
                  initialSaved={savedCollectionIds.has(collection.id ?? "")}
                />
              }
            />
          </div>
        ))}
      </div>
    </Section>
  )
}
