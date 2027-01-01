"use client"

import { useEffect, useRef, useState } from "react"
import type { Route } from "next"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Download01Icon,
  LinkSquare01Icon,
  Cancel01Icon,
  ChevronsRightIcon,
  ChevronsLeftIcon,
} from "@hugeicons/core-free-icons"
import { PublicNote } from "@/types/note"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { DownloadNoteButton } from "@/components/shared/download-note-button"
import { cn } from "@/lib/utils"
import { formatFileSize, formatCompactNumber } from "@/lib/notes/format"
import { useRouter } from "next/navigation"

interface CollectionPdfPreviewDialogProps {
  notes: PublicNote[]
  initialIndex: number
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CollectionPdfPreviewDialog({
  notes,
  initialIndex,
  open,
  onOpenChange,
}: CollectionPdfPreviewDialogProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const hasTrackedView = useRef(false)
  const router = useRouter()

  const currentNote = notes[currentIndex]
  const currentNoteId = currentNote?.id

  // Handle keyboard navigation
  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target instanceof HTMLInputElement ||
          event.target instanceof HTMLTextAreaElement)
      ) {
        return
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault()
        setCurrentIndex((index) => {
          if (index <= 0) return index
          hasTrackedView.current = false
          return index - 1
        })
      } else if (event.key === "ArrowRight") {
        event.preventDefault()
        setCurrentIndex((index) => {
          if (index >= notes.length - 1) return index
          hasTrackedView.current = false
          return index + 1
        })
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [notes.length, open])

  // Track view when note changes
  useEffect(() => {
    if (!open || !currentNoteId || hasTrackedView.current) return

    hasTrackedView.current = true
    const controller = new AbortController()

    void fetch(`/api/notes/${currentNoteId}/view`, {
      method: "POST",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Unable to record note view.")
        }
        const result: unknown = await response.json()
        if (
          typeof result === "object" &&
          result !== null &&
          "success" in result &&
          result.success === true &&
          "isNewView" in result &&
          result.isNewView === true
        ) {
          router.refresh()
        }
      })
      .catch((error) => {
        if (controller.signal.aborted) return
        hasTrackedView.current = false
        console.error("Failed to track note view:", error)
      })
    return () => controller.abort()
  }, [currentNoteId, open, router])

  const handlePrevious = () => {
    setCurrentIndex((index) => {
      if (index <= 0) return index
      hasTrackedView.current = false
      return index - 1
    })
  }

  const handleNext = () => {
    setCurrentIndex((index) => {
      if (index >= notes.length - 1) return index
      hasTrackedView.current = false
      return index + 1
    })
  }

  const handleClose = () => {
    onOpenChange(false)
  }

  if (!currentNote) return null

  const previewUrl = `/api/notes/${currentNote.id}/preview` as Route

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "fixed! inset-2! flex! h-[calc(100dvh-1rem)]! w-[calc(100vw-1rem)]! max-w-none! translate-x-0! translate-y-0! gap-0! overflow-hidden! p-0!",
          "sm:inset-4! sm:h-[calc(100dvh-2rem)]! sm:w-[calc(100vw-2rem)]!"
        )}
      >
        <div className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-xl bg-popover">
          <DialogHeader className="shrink-0 border-b bg-popover/95 px-4 py-3 backdrop-blur supports-backdrop-filter:backdrop-blur-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-lg font-medium">
                  {currentNote.title}
                </DialogTitle>
                <DialogDescription className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                  <span className="truncate">
                    {currentNote.contributor.name}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {formatCompactNumber(currentNote.pageCount ?? 0)}{" "}
                    {currentNote.pageCount === 1 ? "page" : "pages"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatFileSize(currentNote.fileSizeBytes ?? 0)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {formatCompactNumber(currentNote.downloadCount)} downloads
                  </span>
                </DialogDescription>
              </div>
              <div className="flex shrink-0 items-center gap-2 self-end sm:self-auto">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handlePrevious}
                  disabled={currentIndex === 0}
                  aria-label="Previous note"
                >
                  <HugeiconsIcon
                    icon={ChevronsLeftIcon}
                    size={20}
                    color="currentColor"
                    strokeWidth={2}
                  />
                </Button>
                <span className="px-2 text-sm text-muted-foreground">
                  {currentIndex + 1} / {notes.length}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleNext}
                  disabled={currentIndex === notes.length - 1}
                  aria-label="Next note"
                >
                  <HugeiconsIcon
                    icon={ChevronsRightIcon}
                    size={20}
                    color="currentColor"
                    strokeWidth={2}
                  />
                </Button>
              </div>
            </div>
          </DialogHeader>

          <div className="relative min-h-0 flex-1 bg-muted/30">
            <iframe
              src={previewUrl}
              title={`${currentNote.title} — PDF preview`}
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t bg-popover/95 px-4 py-3 backdrop-blur supports-backdrop-filter:backdrop-blur-sm">
            <div className="flex flex-wrap items-center gap-2">
              <DownloadNoteButton
                noteId={currentNote.id}
                variant="default"
                className="gap-2"
              >
                <HugeiconsIcon
                  icon={Download01Icon}
                  size={16}
                  color="currentColor"
                  strokeWidth={2}
                  className="size-4"
                />
                Download PDF
              </DownloadNoteButton>

              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <HugeiconsIcon
                      icon={LinkSquare01Icon}
                      size={16}
                      strokeWidth={2}
                      className="mr-1 size-4"
                      aria-hidden="true"
                    />
                    Open in new tab
                  </a>
                }
              />
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              aria-label="Close preview"
            >
              <HugeiconsIcon
                icon={Cancel01Icon}
                size={20}
                color="currentColor"
                strokeWidth={2}
              />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
