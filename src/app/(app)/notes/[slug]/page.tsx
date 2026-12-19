import { Metadata, Route } from "next"
import { notFound, redirect } from "next/navigation"

import { NoteDetailContent } from "@/components/notes/note-detail-content"
import { NoteJsonLd } from "@/components/seo/note-json-ld"
import { getPublishedNoteBySlug } from "@/lib/notes/get-note"
import { createMetadata } from "@/lib/seo"
import { slugToTitle } from "@/utils/slug"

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

export default async function NoteDetailPage({ params }: NoteDetailPageProps) {
  const { slug } = await params
  const note = await getPublishedNoteBySlug(slug)

  if (!note) notFound()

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
      <NoteDetailContent note={note} backHref={"/notes" as Route} />
    </div>
  )
}
