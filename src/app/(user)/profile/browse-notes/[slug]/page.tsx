import { Metadata } from "next"
import { notFound } from "next/navigation"

import { NoteDetailContent } from "@/components/notes/note-detail-content"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { getPublishedNoteBySlug } from "@/lib/notes/get-note"

export const metadata: Metadata = {
  title: "Note details",
  description: "View and download public study notes.",
  robots: { index: false, follow: false },
}

export default async function DashboardNoteDetailPage(
  props: PageProps<"/profile/browse-notes/[slug]">
) {
  const { slug } = await props.params
  const [note, user] = await Promise.all([
    getPublishedNoteBySlug(slug),
    getCurrentUser(),
  ])

  if (!note) notFound()

  return (
    <DashboardContainer>
      <NoteDetailContent
        note={note}
        isOwner={user?.id === note.contributor.id}
        backHref="/profile/browse-notes"
        backLabel="Browse Notes"
        tagSearchPath="/profile/browse-notes"
      />
    </DashboardContainer>
  )
}
