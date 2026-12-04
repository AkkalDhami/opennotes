import { ContributorPagination } from "./contributor-pagination"
import { NoteCard } from "@/components/notes/note-card"
import { PublicNote } from "@/types/note"

export function ContributorNotes({
  notes,
  page,
  totalPages,
  username,
  isOwner = false,
}: {
  notes: PublicNote[]
  page: number
  totalPages: number
  username: string
  isOwner?: boolean
}) {
  if (notes.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No published notes yet.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="columns-1 gap-3 sm:columns-2 lg:columns-2">
        {notes.map((note) => (
          <NoteCard key={note.id} note={note} isOwner={isOwner} />
        ))}
      </div>

      <ContributorPagination
        page={page}
        totalPages={totalPages}
        buildHref={(p) =>
          p > 1
            ? `/contributors/${username}?page=${p}`
            : `/contributors/${username}`
        }
      />
    </div>
  )
}
