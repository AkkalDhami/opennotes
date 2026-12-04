"use client"

import { useEffect, useRef } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Download01Icon, LinkSquare01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { PublicNote } from "@/types/note"

interface NotePdfViewerProps {
  note: PublicNote
  fileUrl: string
}

export function NotePdfViewer({ note, fileUrl }: NotePdfViewerProps) {
  const hasTrackedView = useRef(false)

  useEffect(() => {
    if (hasTrackedView.current) return

    hasTrackedView.current = true

    fetch(`/api/notes/${note.id}/view`, {
      method: "POST",
    }).catch((error) => {
      hasTrackedView.current = false
      console.error("Failed to track note view:", error)
    })
  }, [note.id])

  return (
    <div id="viewer" className="scroll-mt-20">
      <div className="hidden overflow-hidden rounded-lg border md:block">
        <iframe
          src={fileUrl}
          title={`${note.title} — PDF preview`}
          className="h-[80vh] min-h-105 w-full"
        />
      </div>

      <div className="flex min-h-100 flex-col items-center justify-center gap-3 rounded-lg border p-6 text-center md:hidden">
        <p className="text-sm text-muted-foreground">
          Open this document in your browser&apos;s PDF viewer for a better
          reading experience.
        </p>

        <Button
          nativeButton={false}
          render={<a href={fileUrl} target="_blank" rel="noreferrer" />}
          className="w-full gap-2"
        >
          <HugeiconsIcon
            icon={LinkSquare01Icon}
            size={16}
            color="currentColor"
            strokeWidth={2}
            className="size-4"
          />
          Open PDF
        </Button>

        <Button
          variant="outline"
          nativeButton={false}
          render={<a href={`/api/notes/${note.id}/download`} />}
          className="w-full gap-2"
        >
          <HugeiconsIcon
            icon={Download01Icon}
            size={16}
            color="currentColor"
            strokeWidth={2}
            className="size-4"
          />
          Download PDF
        </Button>
      </div>
    </div>
  )
}
