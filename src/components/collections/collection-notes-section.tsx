"use client"

import { useState } from "react"
import { NoteCard } from "@/components/notes/note-card"
import { CollectionPdfPreviewDialog } from "@/components/notes/collection-pdf-preview-dialog"
import type { PublicNote } from "@/types/note"

interface CollectionNotesSectionProps {
  notes: PublicNote[]
}

export function CollectionNotesSection({ notes }: CollectionNotesSectionProps) {
  const [previewIndex, setPreviewIndex] = useState<number | null>(null)

  const handleOpenPreview = (index: number) => {
    setPreviewIndex(index)
  }

  const handleClosePreview = () => {
    setPreviewIndex(null)
  }

  return (
    <>
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-muted-foreground">Notes</h2>
        {notes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            This collection doesn&apos;t have any published notes yet.
          </p>
        ) : (
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {notes.map((note, index) => (
              <NoteCard
                key={note.id}
                note={note}
                onClick={() => handleOpenPreview(index)}
              />
            ))}
          </div>
        )}
      </section>

      {previewIndex !== null && (
        <CollectionPdfPreviewDialog
          notes={notes}
          initialIndex={previewIndex}
          open
          onOpenChange={(isOpen) => {
            if (!isOpen) handleClosePreview()
          }}
        />
      )}
    </>
  )
}
