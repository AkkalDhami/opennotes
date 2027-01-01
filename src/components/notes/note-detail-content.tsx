import { Suspense } from "react"
import Link from "next/link"
import type { Route } from "next"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeft02Icon,
  Calendar04Icon,
  Download01Icon,
  File01Icon,
  File02Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons"

import { NoteActions } from "@/components/notes/note-actions"
import { NotePdfViewer } from "@/components/notes/note-pdf-viewer"
import { ContributorPreview } from "@/components/notes/contributor-preview"
import { RelatedNotes } from "@/components/notes/related-notes"
import { NoteSourceInfo } from "@/components/notes/note-source-info"
import { NoteInformation } from "@/components/notes/note-information"
import { Heading } from "@/components/ui/heading"
import { Skeleton } from "@/components/ui/skeleton"
import { buttonVariants } from "@/components/ui/button"
import { NoteBookmarkButton } from "@/components/shared/note-bookmark-button"
import { Signature } from "@/components/ui/signature"
import { env } from "@/configs/env"
import { cn } from "@/lib/utils"
import { formatFileSize, formatCompactNumber } from "@/lib/notes/format"
import { getRelatedNotesByContributor } from "@/lib/notes/get-related-notes"
import { formatNoteMeta } from "@/utils/format"
import { formatDate, formatRelativeTime } from "@/utils/format-date"
import { getEducationNames } from "@/utils/get-edu-name"
import type { PublicNote } from "@/types/note"

interface NoteDetailContentProps {
  note: PublicNote
  isOwner?: boolean
  backHref?: Route
  backLabel?: string
  tagSearchPath?: string
}

export function NoteDetailContent({
  note,
  isOwner = false,
  backHref = "/notes",
  backLabel = "All Notes",
  tagSearchPath = "/notes",
}: NoteDetailContentProps) {
  const fileUrl = note.fileUrl ?? ""
  const publishedDate = new Date(note.publishedAt)
  const contributorNotesPromise = getRelatedNotesByContributor({
    contributorId: note.contributor.id,
  })
  const educationNames = getEducationNames({
    subject: note.subject,
    category: note.category,
    educationLevel: note.educationLevel,
    course: note.course,
    grade: note.grade,
  })

  return (
    <div>
      <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-start">
        <div className="relative flex-1 space-y-4">
          <Link
            href={backHref}
            className={cn(buttonVariants({ variant: "secondary" }))}
          >
            <HugeiconsIcon
              icon={ArrowLeft02Icon}
              size={22}
              color="currentColor"
              strokeWidth={1.5}
            />{" "}
            {backLabel}
          </Link>

          <NoteBookmarkButton
            className="absolute top-0 right-4 z-10"
            noteId={note.id}
            iconClassName="size-6"
            initialBookmarked={note.isBookmarked}
          />

          <div className="flex flex-wrap items-center gap-2 text-base font-medium text-muted-foreground">
            {formatNoteMeta([
              educationNames.educationLevel,
              educationNames.course,
              educationNames.grade,
              educationNames.subject,
              educationNames.category,
              note.topic,
              note.academicYear,
            ])}
          </div>
          <Heading>{note.title}</Heading>
          {note.description ? (
            <p className="text-base text-muted-foreground">
              {note.description}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-4">
            <Stat
              icon={Download01Icon}
              label={note.downloadCount === 1 ? "download" : "downloads"}
              value={formatCompactNumber(note.downloadCount)}
            />
            <Stat
              icon={ViewIcon}
              label={note.viewCount === 1 ? "view" : "views"}
              value={formatCompactNumber(note.viewCount)}
            />
            <Stat
              icon={File01Icon}
              label="file size"
              value={
                note.fileSizeBytes != null
                  ? formatFileSize(note.fileSizeBytes)
                  : "—"
              }
            />
            {note.pageCount != null ? (
              <Stat
                icon={File02Icon}
                label={note.pageCount === 1 ? "page" : "pages"}
                value={formatCompactNumber(note.pageCount)}
              />
            ) : null}
          </div>

          <NoteActions
            note={note}
            fileUrl={fileUrl}
            supportEmail={env.ADMIN_EMAIL}
            isOwner={isOwner}
          />

          <NotePdfViewer note={note} fileUrl={fileUrl} />

          {note.sourceType !== "ORIGINAL" ? (
            <NoteSourceInfo
              sourceType={note.sourceType}
              originalAuthor={note.originalAuthor}
              sourceUrl={note.sourceUrl}
            />
          ) : null}

          {note.lastModifiedAt &&
          formatDate(note.lastModifiedAt, {
            dateStyle: "full",
          }).toLowerCase() !==
            formatDate(publishedDate, { dateStyle: "full" }).toLowerCase() ? (
            <p className="flexx hidden items-center gap-2 text-base text-muted-foreground">
              <HugeiconsIcon
                icon={Calendar04Icon}
                size={24}
                color="currentColor"
                strokeWidth={2}
                className="size-4"
              />
              Updated {formatRelativeTime(new Date(note.lastModifiedAt))}
            </p>
          ) : null}

          <Suspense
            fallback={<Skeleton className="mt-4 h-72 w-full rounded-xl" />}
          >
            <RelatedNotes note={note} />
          </Suspense>
        </div>

        <Suspense fallback={<Skeleton className="h-80 w-full rounded-xl" />}>
          <ContributorPreviewContent
            contributor={note.contributor}
            notesPromise={contributorNotesPromise}
            noteSlug={note.slug}
          />
        </Suspense>
      </div>

      <div className="mt-8">
        <NoteInformation note={note} linkTags tagSearchPath={tagSearchPath} />
      </div>
      <div className="flex items-center justify-end mask-b-from-40%">
        <Signature
          text={`- ${note.contributor.name}`}
          fontSize={20}
          color="var(--color-primary)"
        />
      </div>
    </div>
  )
}

async function ContributorPreviewContent({
  contributor,
  notesPromise,
  noteSlug,
}: {
  contributor: PublicNote["contributor"]
  notesPromise: ReturnType<typeof getRelatedNotesByContributor>
  noteSlug: string
}) {
  const contributorNotes = await notesPromise
  const filteredNotes = contributorNotes.filter(
    (relatedNote) => relatedNote.slug !== noteSlug
  )

  return <ContributorPreview contributor={contributor} notes={filteredNotes} />
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: Parameters<typeof HugeiconsIcon>[0]["icon"]
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-1 rounded-lg text-base text-muted-foreground">
      <HugeiconsIcon
        icon={icon}
        size={14}
        color="currentColor"
        strokeWidth={2}
        className="size-4"
      />
      <span className="font-medium text-foreground">{value}</span>
      <span>{label}</span>
    </div>
  )
}
