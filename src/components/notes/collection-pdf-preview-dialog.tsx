/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/immutability */
"use client"

import { useEffect, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Download01Icon,
  LinkSquare01Icon,
  Cancel01Icon,
  ChevronRight,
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

  // Reset index when notes array changes
  useEffect(() => {
    if (initialIndex < notes.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrentIndex(initialIndex)
    } else {
      setCurrentIndex(0)
    }
  }, [initialIndex, notes.length])

  // Handle keyboard navigation
  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      // Prevent default for navigation keys when dialog is open
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        handlePrevious()
      } else if (event.key === "ArrowRight") {
        event.preventDefault()
        handleNext()
      } else if (event.key === "Escape") {
        event.preventDefault()
        onOpenChange(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [open, onOpenChange])

  // Track view when note changes
  useEffect(() => {
    if (!currentNote || hasTrackedView.current) return

    hasTrackedView.current = true

    fetch(`/api/notes/${currentNote.id}/view`, {
      method: "POST",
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
        hasTrackedView.current = false
        console.error("Failed to track note view:", error)
      })
  }, [currentNote, currentNote.id, router])

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1)
      hasTrackedView.current = false
    }
  }

  const handleNext = () => {
    if (currentIndex < notes.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      hasTrackedView.current = false
    }
  }

  const handleClose = () => {
    onOpenChange(false)
    hasTrackedView.current = false
  }

  if (!currentNote) return null

  const fileUrl = currentNote.fileUrl ?? ""

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "fixed inset-0 z-50 flex max-h-full max-w-full items-center justify-center p-2",
          "sm:max-h-[95vh] sm:max-w-[95vw]"
        )}
      >
        <div className="relative flex h-full max-h-[95vh] w-full flex-col overflow-hidden rounded-xl bg-popover">
          {/* Header */}
          <DialogHeader className="shrink-0 border-b bg-popover/95 px-4 py-3 backdrop-blur supports-backdrop-filter:backdrop-blur-sm">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <DialogTitle className="truncate text-lg font-medium">
                  {currentNote.title}
                </DialogTitle>
                <DialogDescription className="flex items-center gap-3 text-sm text-muted-foreground">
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
              <div className="flex shrink-0 items-center gap-2">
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
                    icon={ChevronRight}
                    size={20}
                    color="currentColor"
                    strokeWidth={2}
                  />
                </Button>
              </div>
            </div>
          </DialogHeader>

          {/* PDF Viewer */}
          <div className="relative flex-1 overflow-auto">
            <div className="h-full min-h-0 w-full">
              <iframe
                src={fileUrl}
                title={`${currentNote.title} — PDF preview`}
                className="h-full min-h-[calc(100vh-200px)] w-full border-0"
                sandbox="allow-scripts allow-same-origin allow-forms"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex shrink-0 items-center justify-between gap-4 border-t bg-popover/95 px-4 py-3 backdrop-blur supports-backdrop-filter:backdrop-blur-sm">
            <div className="flex items-center gap-2">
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
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer">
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
