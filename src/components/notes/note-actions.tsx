"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import type { Route } from "next"
import {
  Download01Icon,
  ArrowUpRight01Icon,
  Copy01Icon,
  MoreVerticalSquare01Icon,
  FolderAddIcon,
  Flag02Icon,
  Edit02Icon,
} from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { NoteShareButton } from "./note-share-button"
import { NoteQrDialog } from "./note-qr-dialog"
import { PublicNote } from "@/types/note"
import { DownloadNoteButton } from "@/components/shared/download-note-button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useModal } from "@/hooks/use-modal-store"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { useOrigin } from "@/hooks/use-origin"
import { toast } from "react-hot-toast"
import { NoteFeedbackMenuItems } from "./note-feedback-menu-items"

interface NoteActionsProps {
  note: PublicNote
  fileUrl: string
  supportEmail: string
  isOwner?: boolean
}

export function NoteActions({
  note,
  fileUrl,
  supportEmail,
  isOwner = false,
}: NoteActionsProps) {
  const { open } = useModal()

  const { copy } = useCopyToClipboard()
  const origin = useOrigin()
  const url = `${origin}/notes/${note.slug}`

  function handleCopyLink() {
    copy(url)
    toast.success("Link copied successfully!")
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <DownloadNoteButton variant="default" className="gap-2" noteId={note.id}>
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
        size="sm"
        variant="outline"
        nativeButton={false}
        render={
          <a href={fileUrl} target="_blank" rel="noopener noreferrer">
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              size={16}
              strokeWidth={2}
              className="size-4"
              aria-hidden="true"
            />
            Open in new tab
          </a>
        }
      ></Button>

      <NoteQrDialog note={note} />

      <Button
        variant="outline"
        onClick={() =>
          open("add-note-to-collections", {
            addNoteToCollectionsDialog: {
              noteId: note.id,
              noteTitle: note.title,
            },
          })
        }
      >
        <HugeiconsIcon
          icon={FolderAddIcon}
          size={24}
          color="currentColor"
          strokeWidth={2}
        />
        Add to collection
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" aria-label="More Options">
              More
              <HugeiconsIcon
                icon={MoreVerticalSquare01Icon}
                size={16}
                strokeWidth={2}
                className="size-4"
                aria-hidden="true"
              />
            </Button>
          }
        />

        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuGroup>
            {isOwner ? (
              <DropdownMenuItem
                nativeButton={false}
                render={
                  <Link href={`/profile/contributions/${note.id}` as Route}>
                    <HugeiconsIcon
                      icon={Edit02Icon}
                      size={16}
                      strokeWidth={2}
                      className="size-4"
                      aria-hidden="true"
                    />
                    Edit Note
                  </Link>
                }
              />
            ) : null}
            <NoteFeedbackMenuItems
              note={{
                url: url,
                title: note.title,
              }}
              supportEmail={supportEmail}
            />
            <DropdownMenuItem
              onClick={() =>
                open("report-note", {
                  reportNoteId: note.id,
                })
              }
            >
              <HugeiconsIcon
                icon={Flag02Icon}
                size={16}
                strokeWidth={2}
                className="size-4"
                aria-hidden="true"
              />
              Report note
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuGroup>
            <DropdownMenuItem onClick={handleCopyLink}>
              <HugeiconsIcon
                key={"idle"}
                icon={Copy01Icon}
                size={16}
                color="currentColor"
                strokeWidth={2}
              />
              Copy Link
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            render={<NoteShareButton note={note} className="justify-start" />}
          ></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
