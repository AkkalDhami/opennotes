import { Metadata } from "next"

import { PageHeader } from "@/components/shared/page-header"
import { NoteExplorer } from "@/components/notes/note-explorer"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { APP_NAME } from "@/constants/app.constants"

export const metadata: Metadata = {
  title: "Browse Notes",
  description: `Search and explore public study notes on ${APP_NAME}.`,
  robots: { index: false, follow: false },
}

export default function BrowseNotesPage(
  props: PageProps<"/profile/browse-notes">
) {
  return (
    <DashboardContainer>
      <PageHeader
        title="Browse Notes"
        highlight="Notes"
        description="Find study materials shared by students and educators."
      />
      <NoteExplorer
        searchParams={props.searchParams}
        clearFiltersPath="/profile/browse-notes"
        detailPathBase="/profile/browse-notes"
        autoFocus={false}
      />
    </DashboardContainer>
  )
}
