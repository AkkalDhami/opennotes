import { and, eq, ne } from "drizzle-orm"
import { Metadata } from "next"
import { notFound } from "next/navigation"

import { ContributionActionsMenu } from "@/components/contributions/contribution-actions-menu"
import { PrivateNotePreview } from "@/components/notes/private-note-preview"
import { NoteInformation } from "@/components/notes/note-information"
import { StatusBadge } from "@/components/profile/status-badge"
import { PageHeader } from "@/components/shared/page-header"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { db, notes } from "@/db"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { ContributionListItem } from "@/types/contribution"

export const metadata: Metadata = {
  title: "Note details",
  description: "View your note details and private PDF preview.",
  robots: { index: false, follow: false },
}

export default async function ProfileNotePage(
  props: PageProps<"/profile/notes/[id]">
) {
  const [{ id }, user] = await Promise.all([props.params, getCurrentUser()])

  if (!user) notFound()

  const [note] = await db
    .select({
      id: notes.id,
      slug: notes.slug,
      title: notes.title,
      description: notes.description,
      subject: notes.subject,
      category: notes.category,
      educationLevel: notes.educationLevel,
      course: notes.course,
      grade: notes.grade,
      topic: notes.topic,
      academicYear: notes.academicYear,
      tags: notes.tags,
      status: notes.status,
      fileSizeBytes: notes.fileSizeBytes,
      pageCount: notes.pageCount,
      viewCount: notes.viewCount,
      downloadCount: notes.downloadCount,
      createdAt: notes.createdAt,
      publishedAt: notes.publishedAt,
      rejectionReason: notes.rejectionReason,
    })
    .from(notes)
    .where(
      and(
        eq(notes.id, id),
        eq(notes.contributorId, user.id),
        ne(notes.status, "REMOVED")
      )
    )
    .limit(1)

  if (!note) notFound()

  const contribution: ContributionListItem = note

  return (
    <DashboardContainer>
      <PageHeader
        title={note.title}
        description={note.description ?? undefined}
      >
        <div className="flex items-center gap-2">
          <StatusBadge status={note.status} />
          <ContributionActionsMenu
            contribution={contribution}
            showDetails={false}
          />
        </div>
      </PageHeader>

      {note.status === "REJECTED" && note.rejectionReason ? (
        <section className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
          <h2 className="text-sm font-semibold text-destructive">
            Rejection reason
          </h2>
          <p className="mt-1 text-sm text-foreground/80">
            {note.rejectionReason}
          </p>
        </section>
      ) : null}

      <PrivateNotePreview noteId={note.id} title={note.title} />

      <NoteInformation note={note} />
    </DashboardContainer>
  )
}
