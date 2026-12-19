import { createMetadata } from "@/lib/seo"
import { NoteExplorer } from "@/components/notes/note-explorer"
import { ContributorMedalShowcase } from "@/components/shared/medal-showcase"
import { Heading } from "@/components/ui/heading"
import { SubHeading } from "@/components/ui/sub-heading"
import { Highlight } from "@/components/ui/highlight"

export const metadata = createMetadata({
  title: "Browse Educational Notes and PDFs",
  description:
    "Browse educational notes, study materials, class notes, and PDF resources by subject, grade, course, topic, and academic level.",
  path: "/notes",
})

export default function NotesDiscoveryPage({
  searchParams,
}: PageProps<"/notes">) {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Heading>
          Discover{" "}
          <Highlight animate={false} color="var(--primary)" variant="outline">
            Notes
          </Highlight>
        </Heading>
        <SubHeading>
          Find study notes, lecture materials, summaries, and resources shared
          by students and educators.
        </SubHeading>
      </header>

      <NoteExplorer searchParams={searchParams} />
      <ContributorMedalShowcase minimal className="mt-4" />
    </div>
  )
}
