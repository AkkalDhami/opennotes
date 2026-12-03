"use client"

import { NoteCard } from "@/components/notes/note-card"
import type { PublicNote } from "@/types/note"

interface SavedNotesGridProps {
  initialNotes: PublicNote[]
}

export function SavedNotesGrid({ initialNotes }: SavedNotesGridProps) {
  return (
    <div
      className="columns-1 gap-4 sm:columns-2 lg:columns-2 xl:columns-3"
      role="list"
      aria-label="Saved notes"
    >
      {initialNotes.map((note) => (
        <div key={note.id} role="listitem" className="break-inside-avoid">
          <NoteCard note={note} />
        </div>
      ))}
    </div>
  )
}
