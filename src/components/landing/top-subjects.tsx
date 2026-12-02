import Link from "next/link"
import type { Route } from "next"
import { Suspense } from "react"

import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowRight02Icon,
  Atom01Icon,
  BalanceScaleIcon,
  BankIcon,
  BookOpen02Icon,
  BriefcaseIcon,
  CalculatorIcon,
  CoinsIcon,
  ComputerIcon,
  DatabaseIcon,
  DnaIcon,
  EarthIcon,
  PaintBoardIcon,
  PhysicsIcon,
  Recycle01Icon,
  ServerStack03Icon,
  TestTubeIcon,
} from "@hugeicons/core-free-icons"

import { Section } from "@/components/ui/section"
import { Skeleton } from "@/components/ui/skeleton"
import { Reveal, StaggerGroup, StaggerItem } from "@/components/shared/reveal"
import { SectionHeader } from "@/components/shared/section-header"
import { getTopSubjects, type TopSubject } from "@/lib/notes/queries"
import type { NoteView } from "@/types/note"
import { cn } from "@/lib/utils"

interface TopSubjectsSectionProps {
  view?: NoteView
  limit?: number
}

const SUBJECT_ICONS: Record<string, typeof BookOpen02Icon> = {
  physics: PhysicsIcon,
  chemistry: TestTubeIcon,
  biology: DnaIcon,
  "environmental-science": Recycle01Icon,
  "earth-science": EarthIcon,
  astronomy: Atom01Icon,
  mathematics: CalculatorIcon,
  algebra: CalculatorIcon,
  geometry: CalculatorIcon,
  calculus: CalculatorIcon,
  statistics: CalculatorIcon,
  economics: BankIcon,
  business: BriefcaseIcon,
  finance: CoinsIcon,
  accounting: CalculatorIcon,
  probability: CalculatorIcon,
  "computer-science": ComputerIcon,
  "c-programming": ComputerIcon,
  "object-oriented-programming": ComputerIcon,
  programming: ComputerIcon,
  "system-design": ServerStack03Icon,
  "data-structures-and-algorithms": ComputerIcon,
  "database-management-systems": DatabaseIcon,
  "operating-systems": ComputerIcon,
  "computer-networks": ComputerIcon,
  "software-engineering": ComputerIcon,
  "web-development": ComputerIcon,
  "artificial-intelligence": ComputerIcon,
  "machine-learning": ComputerIcon,
  "cyber-security": ComputerIcon,
  law: BalanceScaleIcon,
  "constitutional-law": BalanceScaleIcon,
  "criminal-law": BalanceScaleIcon,
  "civil-law": BalanceScaleIcon,
  "international-law": BalanceScaleIcon,
  arts: PaintBoardIcon,
  "fine-arts": PaintBoardIcon,
  "graphic-design": PaintBoardIcon,
  "ui-ux-design": PaintBoardIcon,
  photography: PaintBoardIcon,
}

function SubjectCard({
  subject,
  view,
}: {
  subject: TopSubject
  view: NoteView
}) {
  const Icon = SUBJECT_ICONS[subject.id] ?? BookOpen02Icon
  const href = `/notes?subject=${encodeURIComponent(subject.id)}`
  const noteLabel = `${subject.noteCount.toLocaleString("en-US")} ${
    subject.noteCount === 1 ? "note" : "notes"
  }`

  if (view === "list") {
    return (
      <Link
        href={href as Route}
        aria-label={`${subject.name}, ${noteLabel}`}
        className="group flex items-center gap-3 py-4 focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <HugeiconsIcon
            icon={Icon}
            size={18}
            color="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          />
        </span>

        <h3 className="min-w-0 flex-1 truncate text-sm font-medium underline-offset-2 group-hover:text-primary group-hover:underline sm:text-base">
          {subject.name}
        </h3>

        <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
          {noteLabel}
        </span>

        <HugeiconsIcon
          icon={ArrowRight02Icon}
          size={18}
          color="currentColor"
          strokeWidth={2}
          className="hidden size-4 shrink-0 -rotate-45 text-muted-foreground group-hover:text-primary sm:block"
          aria-hidden="true"
        />
      </Link>
    )
  }

  return (
    <Link
      href={href as Route}
      aria-label={`${subject.name}, ${noteLabel}`}
      className="group flex h-full min-h-36 flex-col rounded-lg border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <HugeiconsIcon
            icon={Icon}
            size={20}
            color="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          />
        </span>

        <HugeiconsIcon
          icon={ArrowRight02Icon}
          size={18}
          color="currentColor"
          strokeWidth={2}
          className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
          aria-hidden="true"
        />
      </div>

      <div className="mt-auto pt-5">
        <h3 className="truncate text-base font-medium underline-offset-4 group-hover:text-primary group-hover:underline">
          {subject.name}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums">
          {noteLabel}
        </p>
      </div>
    </Link>
  )
}

function TopSubjectsSkeleton({ view }: { view: NoteView }) {
  if (view === "list") {
    return (
      <div className="mt-6 divide-y">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 py-4">
            <Skeleton className="size-9 shrink-0" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-20 shrink-0" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <Skeleton key={index} className="h-36 rounded-lg" />
      ))}
    </div>
  )
}

async function TopSubjectsData({
  view,
  limit,
}: {
  view: NoteView
  limit: number
}) {
  const subjects = await getTopSubjects(limit)

  if (subjects.length === 0) {
    return (
      <div className="mt-6 rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        No published subject notes yet. Check back soon.
      </div>
    )
  }

  return (
    <StaggerGroup
      className={cn(
        "mt-6",
        view === "list"
          ? "divide-y"
          : "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      )}
    >
      {subjects.map((subject) => (
        <StaggerItem
          key={subject.id}
          className={view === "grid" ? "h-full" : undefined}
        >
          <SubjectCard subject={subject} view={view} />
        </StaggerItem>
      ))}
    </StaggerGroup>
  )
}

export function TopSubjectsSection({
  view = "grid",
  limit = 10,
}: TopSubjectsSectionProps) {
  return (
    <Section
      id="top-subjects"
      aria-labelledby="top-subjects-heading"
      className="px-4"
    >
      <Reveal>
        <SectionHeader
          headingId="top-subjects-heading"
          title="Top Subjects"
          description="Explore the subjects with the most shared notes and find your next study resource."
          viewAllHref="/notes"
          viewAllLabel="Browse all notes"
          highlight="Subjects"
        />
      </Reveal>

      <Suspense fallback={<TopSubjectsSkeleton view={view} />}>
        <TopSubjectsData view={view} limit={limit} />
      </Suspense>
    </Section>
  )
}
