import { PageHeader } from "@/components/shared/page-header"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { SavedNotesEmpty } from "@/components/user/saved-notes/saved-notes-empty"
import { SavedNotesGrid } from "@/components/user/saved-notes/saved-notes-grid"
import { SavedNotesToolbar } from "@/components/user/saved-notes/saved-notes-toolbar"
import { APP_NAME } from "@/constants/app.constants"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { getSavedNotes, parseSavedNotesSort } from "@/lib/user/saved-notes"
import { Metadata, Route } from "next"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  NoteCardSkeletonGrid,
  NoteListSkeleton,
} from "@/components/notes/note-card-skeleton"
import { NoteList, NoteListItem } from "@/components/notes/note-list"
import { ContributorProfileCta } from "@/components/contributors/contributor-profile-cta"
import {
  parseNotesView,
  parseParam,
  type NotesView,
} from "@/lib/user/parse-contribution-filters"

export const metadata: Metadata = {
  title: "Saved Notes",
  description: `Find the notes you saved on ${APP_NAME} to read or study later.`,
}

function buildHref(
  targetPage: number,
  query?: string,
  sort?: string,
  view?: NotesView
) {
  const params = new URLSearchParams()
  if (query) params.set("q", query)
  if (sort && sort !== "recent") params.set("sort", sort)
  if (view && view !== "card") params.set("view", view)
  if (targetPage > 1) params.set("page", String(targetPage))
  const qs = params.toString()
  return qs ? `?${qs}` : ""
}

async function SavedNotesContent({
  userId,
  query,
  sort,
  page,
  view,
}: {
  userId: string
  query?: string
  sort: string
  page: number
  view: NotesView
}) {
  const { notes, total, totalPages } = await getSavedNotes({
    userId,
    query,
    sort: parseSavedNotesSort(sort),
    page,
  })

  const isEmpty = notes.length === 0

  if (isEmpty) {
    return (
      <>
        <SavedNotesEmpty query={query} />
      </>
    )
  }

  return (
    <>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {total} {total === 1 ? "saved note" : "saved notes"}
      </p>
      {view === "list" ? (
        <NoteList className="mt-4">
          {notes.map((note, index) => (
            <NoteListItem key={note.id} note={note} index={index} />
          ))}
        </NoteList>
      ) : (
        <SavedNotesGrid
          key={`${query ?? ""}-${sort}-${page}`}
          initialNotes={notes}
        />
      )}

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={
                  `/profile/saved-notes${buildHref(Math.max(1, page - 1), query, sort, view)}` as Route
                }
                aria-disabled={page <= 1}
                className={page <= 1 ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
            {Array.from({ length: totalPages }).map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  href={
                    `/profile/saved-notes${buildHref(i + 1, query, sort, view)}` as Route
                  }
                  isActive={page === i + 1}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href={
                  `/profile/saved-notes${buildHref(Math.min(totalPages, page + 1), query, sort, view)}` as Route
                }
                aria-disabled={page >= totalPages}
                className={
                  page >= totalPages ? "pointer-events-none opacity-50" : ""
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </>
  )
}

export default async function page(props: PageProps<"/profile/saved-notes">) {
  const searchParams = await props.searchParams

  const user = await getCurrentUser()

  if (!user) {
    redirect("/signin?next=/profile/saved-notes")
  }

  const query = parseParam(searchParams.q)?.trim() || undefined
  const sort = parseSavedNotesSort(parseParam(searchParams.sort))
  const page = Number.parseInt(parseParam(searchParams.page) ?? "1", 10) || 1
  const requestedView = parseNotesView(parseParam(searchParams.view), "card")
  const view: NotesView = requestedView === "list" ? "list" : "card"

  return (
    <DashboardContainer>
      <PageHeader
        title="My Saved Notes"
        highlight="Saved Notes"
        description="Find the notes you bookmarked to read or study later."
      />

      <SavedNotesToolbar
        defaultQuery={query ?? ""}
        defaultSort={sort}
        defaultView={view}
      />

      <Suspense
        fallback={
          view === "list" ? (
            <NoteListSkeleton count={6} />
          ) : (
            <NoteCardSkeletonGrid count={9} />
          )
        }
      >
        <SavedNotesContent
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
