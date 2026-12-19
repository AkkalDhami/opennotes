import { Suspense } from "react"

import { NoteSearch } from "@/components/notes/note-search"
import { NoteFilters, NoteFilterOptions } from "@/components/notes/note-filters"
import { NoteSort } from "@/components/notes/note-sort"
import { NoteGrid } from "@/components/notes/note-grid"
import {
  NoteCardSkeletonGrid,
  NoteListSkeleton,
} from "@/components/notes/note-card-skeleton"
import { CollectionViewSwitcher } from "@/components/user/collections/collection-view-switcher"
import { searchNotes } from "@/lib/search"
import { getNoteFilterOptions } from "@/lib/notes/get-filter-options"
import { parseNoteFilters, resolveDefaultSort } from "@/lib/notes/note-filters"
import { DEFAULT_PAGE_SIZE, NoteView } from "@/types/note"

export interface NoteExplorerProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  clearFiltersPath?: string
  detailPathBase?: string
  autoFocus?: boolean
}

export function NoteExplorer({
  searchParams,
  clearFiltersPath = "/notes",
  detailPathBase = "/notes",
  autoFocus = true,
}: NoteExplorerProps) {
  return (
    <>
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="h-14 w-full max-w-2xl animate-pulse rounded-lg border bg-muted/40"
          />
        }
      >
        <NoteSearch autoFocus={autoFocus} detailPathBase={detailPathBase} />
      </Suspense>

      <Suspense fallback={null}>
        <NotesDiscoveryResults
          searchParams={searchParams}
          clearFiltersPath={clearFiltersPath}
        />
      </Suspense>
    </>
  )
}

async function NotesDiscoveryResults({
  searchParams,
  clearFiltersPath,
}: NoteExplorerProps) {
  const resolvedSearchParams = await searchParams
  const filters = parseNoteFilters(resolvedSearchParams)
  const sort = resolveDefaultSort(filters)
  const view = filters.view ?? "grid"

  return (
    <>
      <Suspense fallback={null}>
        <NoteFiltersSection />
      </Suspense>

      <Suspense
        key={JSON.stringify(resolvedSearchParams)}
        fallback={<NoteResultsSkeleton view={view} />}
      >
        <NoteResults
          filters={{ ...filters, sort }}
          view={view}
          clearFiltersPath={clearFiltersPath ?? "/notes"}
        />
      </Suspense>
    </>
  )
}

async function NoteFiltersSection() {
  const options: NoteFilterOptions = await getNoteFilterOptions()
  return <NoteFilters options={options} />
}

function NoteResultsActions({ view }: { view: NoteView }) {
  return (
    <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
      <NoteSort />
      <CollectionViewSwitcher
        value={view}
        views={["grid", "list"]}
        label="Note layout"
        className="shrink-0"
      />
    </div>
  )
}

function NoteResultsSkeleton({ view }: { view: NoteView }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col-reverse items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="h-5 w-32 animate-pulse rounded bg-muted" />
        <NoteResultsActions view={view} />
      </div>
      {view === "list" ? <NoteListSkeleton /> : <NoteCardSkeletonGrid />}
    </div>
  )
}

async function NoteResults({
  filters,
  view,
  clearFiltersPath,
}: {
  filters: Parameters<typeof searchNotes>[0]
  view: NoteView
  clearFiltersPath: string
}) {
  const result = await searchNotes({ ...filters, pageSize: DEFAULT_PAGE_SIZE })

  return (
    <div className="space-y-4">
      <div className="flex flex-col-reverse items-start justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-sm text-muted-foreground">
          {result.total.toLocaleString()} note{result.total === 1 ? "" : "s"}{" "}
          found
        </p>
        <NoteResultsActions view={view} />
      </div>
      <NoteGrid
        result={result}
        filters={filters}
        view={view}
        clearFiltersPath={clearFiltersPath}
      />
    </div>
  )
}
