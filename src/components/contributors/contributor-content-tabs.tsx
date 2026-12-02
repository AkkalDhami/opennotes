"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { NoteSort, PublicCollection } from "@/types/contributor"
import type { NoteView, PublicNote } from "@/types/note"

import { ContributorCollections } from "./contributor-collections"
import { ContributorNotes } from "./contributor-notes"

type ProfileTab = "notes" | "collections"

interface ContributorContentTabsProps {
  notes: PublicNote[]
  notesCount: number
  totalPages: number
  currentPage: number
  currentSort: NoteSort
  username: string
  isOwner: boolean
  collections: PublicCollection[]
}

function countCollections(collections: PublicCollection[]): number {
  return collections.reduce(
    (total, collection) =>
      total + 1 + countCollections(collection.children ?? []),
    0
  )
}

export function ContributorContentTabs({
  notes,
  notesCount,
  totalPages,
  currentPage,
  currentSort,
  username,
  isOwner,
  collections,
}: ContributorContentTabsProps) {
  const [activeTab, setActiveTab] = React.useState<ProfileTab>("notes")
  const searchParams = useSearchParams()
  const view: NoteView = searchParams.get("view") === "list" ? "list" : "grid"
  const collectionCount = countCollections(collections)

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return

    event.preventDefault()
    const nextTab: ProfileTab = activeTab === "notes" ? "collections" : "notes"
    setActiveTab(nextTab)
    document.getElementById(`contributor-tab-${nextTab}`)?.focus()
  }

  return (
    <section aria-label="Contributor content" className="flex flex-col gap-6">
      <div
        role="tablist"
        aria-label="Notes and collections"
        onKeyDown={handleTabKeyDown}
        className="inline-flex w-fit max-w-full items-center rounded-lg border bg-muted/40 p-1"
      >
        <Button
          id="contributor-tab-notes"
          type="button"
          role="tab"
          aria-selected={activeTab === "notes"}
          aria-controls="contributor-panel-notes"
          tabIndex={activeTab === "notes" ? 0 : -1}
          variant={activeTab === "notes" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("notes")}
          className="gap-2"
        >
          Notes
          <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
            {notesCount.toLocaleString("en-US")}
          </span>
        </Button>

        <Button
          id="contributor-tab-collections"
          type="button"
          role="tab"
          aria-selected={activeTab === "collections"}
          aria-controls="contributor-panel-collections"
          tabIndex={activeTab === "collections" ? 0 : -1}
          variant={activeTab === "collections" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("collections")}
          className="gap-2"
        >
          Collections
          <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
            {collectionCount.toLocaleString("en-US")}
          </span>
        </Button>
      </div>

      <div
        id="contributor-panel-notes"
        role="tabpanel"
        aria-labelledby="contributor-tab-notes"
        hidden={activeTab !== "notes"}
        className={cn("min-w-0", activeTab !== "notes" && "hidden")}
      >
        <ContributorNotes
          notes={notes}
          totalPages={totalPages}
          currentPage={currentPage}
          currentSort={currentSort}
          username={username}
          isOwner={isOwner}
          view={view}
        />
      </div>

      <div
        id="contributor-panel-collections"
        role="tabpanel"
        aria-labelledby="contributor-tab-collections"
        hidden={activeTab !== "collections"}
        className={cn("min-w-0", activeTab !== "collections" && "hidden")}
      >
        <ContributorCollections
          collections={collections}
          isOwner={isOwner}
          view={view}
        />
      </div>
    </section>
  )
}
