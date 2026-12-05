import { Suspense } from "react"
import { createMetadata } from "@/lib/seo"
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
import { Heading } from "@/components/ui/heading"
import { SubHeading } from "@/components/ui/sub-heading"
import { ContributorMedalShowcase } from "@/components/shared/medal-showcase"
import { Highlight } from "@/components/ui/highlight"

export const metadata = createMetadata({
  title: "Browse Educational Notes and PDFs",
  description:
    "Browse educational notes, study materials, class notes, and PDF resources by subject, grade, course, topic, and academic level.",
  path: "/notes",
})
export interface NotesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default function NotesDiscoveryPage({ searchParams }: NotesPageProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Heading>
          Discover{" "}
          <Highlight animate={false} color="var(--primary)" variant="outline">
            Notes
          </Highlight>
        </Heading>
        <SubHeading>
          Find study notes, lecture materials, summaries, and resources shared
          by students and educators.
        </SubHeading>
      </header>

      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="h-14 w-full max-w-2xl animate-pulse rounded-lg border bg-muted/40"
          />
        }
      >
        <NoteSearch />
      </Suspense>

      <Suspense fallback={null}>
        <NotesDiscoveryResults searchParams={searchParams} />
      </Suspense>

      <ContributorMedalShowcase minimal className="mt-4" />
    </div>
  )
}

async function NotesDiscoveryResults({ searchParams }: NotesPageProps) {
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
        <NoteResults filters={{ ...filters, sort }} view={view} />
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
}: {
  filters: Parameters<typeof searchNotes>[0]
  view: NoteView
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
      <NoteGrid result={result} filters={filters} view={view} />
    </div>
  )
}
