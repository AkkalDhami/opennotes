import { NoteCard } from "@/components/notes/note-card"
import { NoteList, NoteListItem } from "@/components/notes/note-list"
import { Reveal } from "@/components/shared/reveal"
import { CollectionViewSwitcher } from "@/components/user/collections/collection-view-switcher"
import type { NoteView, PublicNote } from "@/types/note"
import type { NoteSort } from "@/types/contributor"

import {
  ContributorNotesPagination,
  ContributorNotesSort,
} from "./contributor-notes-pagination"
import { ContributorEmptyState } from "./contributor-empty-state"
import { SubHeading } from "@/components/ui/sub-heading"

interface ContributorNotesProps {
  notes: PublicNote[]
  totalPages: number
  currentPage: number
  currentSort: NoteSort
  username: string
  isOwner: boolean
  view: NoteView
}

export function ContributorNotes({
  notes,
  totalPages,
  currentPage,
  currentSort,
  username,
  isOwner,
  view,
}: ContributorNotesProps) {
  return (
    <section
      aria-labelledby="contributor-notes-heading"
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <SubHeading as="h3" id="contributor-notes-heading">
            Notes
          </SubHeading>
          <SubHeading>
            Latest notes shared by{" "}
            <span className="font-medium text-foreground">@{username}.</span>
          </SubHeading>
        </div>
        {notes.length > 0 && (
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <ContributorNotesSort
              username={username}
              currentSort={currentSort}
            />
            <CollectionViewSwitcher
              value={view}
              views={["grid", "list"]}
              label="Notes layout"
              className="shrink-0"
            />
          </div>
        )}
      </div>

      {notes.length === 0 ? (
        <ContributorEmptyState
          message={
            isOwner
              ? "You haven't shared any notes yet."
              : "This contributor hasn't shared any notes yet."
          }
          description={
            isOwner
              ? "Help other students by sharing your first note."
              : undefined
          }
          ctaLabel={isOwner ? "Share Your Notes" : undefined}
          ctaHref={isOwner ? "/profile/contribute" : undefined}
        />
      ) : (
        <>
          {view === "list" ? (
            <NoteList>
              {notes.map((note, index) => (
                <NoteListItem
                  key={note.id}
                  note={note}
                  isOwner={isOwner}
                  index={index}
                  reveal
                />
              ))}
            </NoteList>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {notes.map((note, index) => (
                <Reveal
                  key={note.id}
                  className="h-full"
                  amount={0.2}
                  delay={Math.min(index, 5) * 0.06}
                >
                  <NoteCard note={note} fullHeight isOwner={isOwner} />
                </Reveal>
              ))}
            </div>
          )}

          <ContributorNotesPagination
            username={username}
            currentPage={currentPage}
            totalPages={totalPages}
          />
        </>
      )}
    </section>
  )
}
