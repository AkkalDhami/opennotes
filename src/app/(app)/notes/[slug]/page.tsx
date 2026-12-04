import { Suspense } from "react"
import { Metadata, Route } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeft02Icon,
  Calendar04Icon,
  Download01Icon,
  File01Icon,
  File02Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons"
import { Badge } from "@/components/ui/badge"
import { getPublishedNoteBySlug } from "@/lib/notes/get-note"
import { NoteActions } from "@/components/notes/note-actions"
import { NotePdfViewer } from "@/components/notes/note-pdf-viewer"
import { ContributorPreview } from "@/components/notes/contributor-preview"
import { RelatedNotes } from "@/components/notes/related-notes"
import { formatFileSize, formatCompactNumber } from "@/lib/notes/format"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { slugToTitle } from "@/utils/slug"
import { Heading } from "@/components/ui/heading"
import { formatDate, formatRelativeTime } from "@/utils/format-date"
import { getRelatedNotesByContributor } from "@/lib/notes/get-related-notes"
import { NoteSourceInfo } from "@/components/notes/note-source-info"
import { createMetadata } from "@/lib/seo"
import { NoteJsonLd } from "@/components/seo/note-json-ld"
import { formatNoteMeta } from "@/utils/format"
import { NoteBookmarkButton } from "@/components/shared/note-bookmark-button"
import { getEducationNames } from "@/utils/get-edu-name"
import { Signature } from "@/components/ui/signature"
import { env } from "@/configs/env"
import { Skeleton } from "@/components/ui/skeleton"
import type { PublicNote } from "@/types/note"

interface NoteDetailPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: NoteDetailPageProps): Promise<Metadata> {
  const { slug } = await params

  const note = await getPublishedNoteBySlug(slug)

  if (!note) {
    redirect("/notes")
  }

  const subject = slugToTitle(note.subject)
  const grade = note.grade ? ` ${slugToTitle(note.grade)}` : ""
  const title = `${note.title} — ${subject}${grade} Notes — ${note.contributor.name} (@${note.contributor.username})`

  const description =
    note.description?.slice(0, 155) ||
    `${note.title} — ${subject}${grade} notes. View and download this educational PDF shared by @${note.contributor.username}.`

  return createMetadata({
    title,
    description,
    path: `/notes/${note.slug}`,
    image: null,
    type: "article",
    authors: [note.contributor.name],
    publishedTime: note.publishedAt?.toISOString(),
    modifiedTime: note.lastModifiedAt?.toISOString(),
    keywords: [note.subject, note.grade, ...note.tags].filter(
      (keyword): keyword is string =>
        typeof keyword === "string" && keyword.length > 0
    ),
  })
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

export default async function NoteDetailPage({ params }: NoteDetailPageProps) {
  const { slug } = await params
  const note = await getPublishedNoteBySlug(slug)

  if (!note) {
    notFound()
  }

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
      <NoteJsonLd
        note={{
          contributor: note.contributor,
          description: note.description,
          grade: note.grade || "",
          publishedAt: note.publishedAt,
          updatedAt: note.lastModifiedAt,
          slug: note.slug,
          subject: note.subject,
          tags: note.tags,
          title: note.title,
        }}
      />
      <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-start">
        <div className="relative flex-1 space-y-4">
          <Link
            href={"/notes" as Route}
            className={cn(
              buttonVariants({
                variant: "secondary",
              })
            )}
          >
            <HugeiconsIcon
              icon={ArrowLeft02Icon}
              size={22}
              color="currentColor"
              strokeWidth={1.5}
            />{" "}
            All Notes
          </Link>

          <NoteBookmarkButton
            className="absolute top-0 right-4 z-10"
            noteId={note.id}
            iconClassName={"size-6"}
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
          {note.description && (
            <p className="text-base text-muted-foreground">
              {note.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <Stat
              icon={Download01Icon}
              label={note.downloadCount === 1 ? "download" : "downloads"}
              value={formatCompactNumber(note.downloadCount)}
            />

            <Stat
              icon={ViewIcon}
              label={note.viewCount === 1 ? "view" : "views"}
              value={formatCompactNumber(note.viewCount) ?? 0}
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

            {note.pageCount != null && (
              <Stat
                icon={File02Icon}
                label={note.pageCount === 1 ? "page" : "pages"}
                value={
                  note.pageCount != null
                    ? formatCompactNumber(note.pageCount)
                    : "-"
                }
              />
            )}
          </div>

          <NoteActions
            note={note}
            fileUrl={fileUrl}
            supportEmail={env.ADMIN_EMAIL}
          />

          <NotePdfViewer note={note} fileUrl={fileUrl} />

          {note.sourceType !== "ORIGINAL" && (
            <NoteSourceInfo
              sourceType={note.sourceType}
              originalAuthor={note.originalAuthor}
              sourceUrl={note.sourceUrl}
            />
          )}

          <div className="mt-4 space-y-4">
            {note.tags.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {note.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/notes?tags=${encodeURIComponent(tag)}` as Route}
                  >
                    <Badge
                      variant="outline"
                      className="text-sm hover:bg-secondary/80"
                    >
                      #{tag}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <p className="flex gap-2 text-base text-muted-foreground sm:items-center">
                <HugeiconsIcon
                  icon={Calendar04Icon}
                  size={24}
                  color="currentColor"
                  strokeWidth={2}
                  className="mt-[calc(1lh-1.2rem)] size-4 sm:mt-0"
                />
                Published{" "}
                {formatDate(publishedDate, {
                  dateStyle: "full",
                })}
              </p>
              {note.lastModifiedAt &&
                formatDate(note.lastModifiedAt, {
                  dateStyle: "full",
                }).toLocaleLowerCase() !==
                  formatDate(publishedDate, {
                    dateStyle: "full",
                  }).toLocaleLowerCase() && (
                  <p className="flex gap-2 text-base text-muted-foreground sm:items-center">
                    <HugeiconsIcon
                      icon={Calendar04Icon}
                      size={24}
                      color="currentColor"
                      strokeWidth={2}
                      className="mt-[calc(1lh - 1.2rem)] size-4 sm:mt-0"
                    />
                    Updated {formatRelativeTime(new Date(note.lastModifiedAt))}
                  </p>
                )}
            </div>
          </div>

          <Suspense
            fallback={<Skeleton className="mt-4 h-72 w-full rounded-xl" />}
          >
            <RelatedNotes note={note} />
          </Suspense>
        </div>
        {/* <div className="sticky top-12 self-start lg:w-full lg:max-w-84"> */}
        <Suspense fallback={<Skeleton className="h-80 w-full rounded-xl" />}>
          <ContributorPreviewContent
            contributor={note.contributor}
            notesPromise={contributorNotesPromise}
            noteSlug={note.slug}
          />
        </Suspense>
        {/* </div> */}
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
