"use client"

import { motion, useReducedMotion, Variants } from "motion/react"
import { cn } from "@/lib/utils"
import { Section } from "@/components/ui/section"
import { Container } from "@/components/ui/container"
import { Heading } from "@/components/ui/heading"
import { Highlight } from "@/components/ui/highlight"
import { HugeiconsIcon } from "@hugeicons/react"
import { EyeIcon, Share08Icon } from "@hugeicons/core-free-icons"
import Link from "next/link"

/**
 * Stageshow-inspired Features Section
 * Bento grid layout with faux product UI in each card
 * 6 features, 3 rows, 2 cards per row - clean and balanced
 */

interface FeatureConfig {
  id: string
  title: string
  description: string
  ui: string
  // Bento grid sizing
  colSpan: number
  rowSpan: number
  minHeight: string
}

// Bento grid configuration - 6 features, clean 2-cards-per-row layout
const FEATURES: FeatureConfig[] = [
  {
    id: "pdf-viewer",
    title: "Read in browser",
    description:
      "Open any note instantly. Scroll, zoom, jump to page, toggle dark mode.",
    ui: "pdf-viewer",
    colSpan: 2,
    rowSpan: 2,
    minHeight: "min-h-[400px] lg:min-h-[480px]",
  },
  {
    id: "search",
    title: "Find notes fast",
    description:
      "Search titles, subjects, topics, tags, and contributors. Results as you type.",
    ui: "search",
    colSpan: 2,
    rowSpan: 2,
    minHeight: "min-h-[400px] lg:min-h-[480px]",
  },
  {
    id: "dashboard",
    title: "Track your impact",
    description:
      "See notes shared, total downloads, views, and top subjects at a glance.",
    ui: "dashboard",
    colSpan: 2,
    rowSpan: 2,
    minHeight: "min-h-[400px] lg:min-h-[480px]",
  },
  {
    id: "collections",
    title: "Share collections",
    description:
      "Group notes into lists like 'Physics Finals Prep' and share with classmates.",
    ui: "collections",
    colSpan: 2,
    rowSpan: 2,
    minHeight: "min-h-[400px] lg:min-h-[480px]",
  },
  {
    id: "qr-sharing",
    title: "QR code sharing",
    description:
      "Display a code on the smartboard. Students scan and the note opens instantly.",
    ui: "qr-sharing",
    colSpan: 2,
    rowSpan: 1,
    minHeight: "min-h-[200px] lg:min-h-[220px]",
  },
  {
    id: "profiles",
    title: "Build your profile",
    description:
      "Show your notes, subjects, badges, and verification status publicly.",
    ui: "profiles",
    colSpan: 2,
    rowSpan: 1,
    minHeight: "min-h-[200px] lg:min-h-[220px]",
  },
] as const

type FeatureId = (typeof FEATURES)[number]["id"]

export function FeaturesSectionStageshow() {
  const shouldReduceMotion = useReducedMotion()

  const grid: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: shouldReduceMotion ? 0 : 0.06 } },
  }

  const tile: Variants = {
    hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.2 : 0.5,
        ease: [0.23, 1, 0.32, 1],
      },
    },
  }

  // Bento grid: 4 columns, 3 rows
  // Row 1: [PDF Viewer 2x2]     [Search 2x2]
  // Row 2: [Dashboard 2x2]       [Collections 2x2]
  // Row 3: [QR Sharing 2x1]      [Profiles 2x1]
  // Clean 2-cards-per-row layout, no row has 3 cards

  return (
    <Section
      id="features"
      className="relative isolate overflow-hidden py-16 lg:py-24"
    >
      <Container>
        {/* Header */}
        <div className="mx-auto mb-12 max-w-2xl text-center lg:mb-16">
          <motion.div
            initial={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          >
            <Heading className="mb-4">
              Find it, read it,{" "}
              <Highlight animate={false} variant="outline">
                share it
              </Highlight>
            </Heading>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Everything you need to get from a search to a finished study
              session, and to share your own notes once you&apos;re done.
            </p>
          </motion.div>
        </div>

        {/* Feature Grid - Bento-style layout */}
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          variants={grid}
          className="grid grid-cols-4 gap-4 lg:gap-5"
          role="list"
          aria-label="Product features"
          style={{ gridAutoRows: "minmax(200px, auto)" }}
        >
          {FEATURES.map((feature) => (
            <motion.article
              key={feature.id}
              variants={tile}
              style={{
                gridColumn: `span ${feature.colSpan}`,
                gridRow: `span ${feature.rowSpan}`,
              }}
              className={cn(
                "relative isolate overflow-hidden rounded-2xl bg-muted/30",
                feature.minHeight
              )}
              role="listitem"
            >
              {/* Feature UI Preview - The faux product interface fills the card */}
              <div className="relative h-full w-full" aria-hidden="true">
                <FeatureUIPreview featureId={feature.id} />
              </div>
            </motion.article>
          ))}
        </motion.div>

        {/* Subtle CTA at bottom */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: 0.3 }}
          className="mt-16 text-center"
        >
          <p className="mb-4 text-sm text-muted-foreground">
            Ready to start studying or sharing?
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center sm:gap-4">
            <Link
              href="/notes"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <HugeiconsIcon icon={EyeIcon} size={18} aria-hidden="true" />
              Browse Notes
            </Link>
            <a
              href="/contribution"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <HugeiconsIcon icon={Share08Icon} size={18} aria-hidden="true" />
              Share Your Notes
            </a>
          </div>
        </motion.div>
      </Container>
    </Section>
  )
}

/**
 * Feature UI Preview - Renders a faux product UI for each feature
 * These are simplified, recognizable product interfaces, not wireframes
 */
function FeatureUIPreview({ featureId }: { featureId: FeatureId }) {
  switch (featureId) {
    case "pdf-viewer":
      return <PDFViewerPreview />
    case "search":
      return <SearchPreview />
    case "dashboard":
      return <DashboardPreview />
    case "collections":
      return <CollectionsPreview />
    case "qr-sharing":
      return <QRSharingPreview />
    case "profiles":
      return <ProfilesPreview />
    default:
      return null
  }
}

/**
 * 1. PDF Viewer Preview - Toolbar + page preview
 */
function PDFViewerPreview() {
  return (
    <div className="flex h-full flex-col gap-3">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 rounded-lg border border-border/30 bg-muted/50 px-2 py-2">
        <div className="flex items-center gap-1.5">
          <button
            className="flex size-8 items-center justify-center rounded-lg border border-border/50 bg-background transition-colors hover:bg-muted"
            aria-label="Previous page"
          >
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <div className="w-20 text-center font-mono text-xs text-muted-foreground">
            Page 3 / 24
          </div>
          <button
            className="flex size-8 items-center justify-center rounded-lg border border-border/50 bg-background transition-colors hover:bg-muted"
            aria-label="Next page"
          >
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="flex size-8 items-center justify-center rounded-lg border border-border/50 bg-background transition-colors hover:bg-muted"
            aria-label="Zoom out"
          >
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
          </button>
          <button
            className="flex size-8 items-center justify-center rounded-lg border border-border/50 bg-background transition-colors hover:bg-muted"
            aria-label="Zoom in"
          >
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
          </button>
          <button
            className="flex size-8 items-center justify-center rounded-lg border border-border/50 bg-background transition-colors hover:bg-muted"
            aria-label="Toggle dark mode"
          >
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          </button>
        </div>
      </div>

      {/* Page content preview */}
      <div className="relative flex-1 overflow-hidden rounded-lg border border-border/30 bg-white">
        {/* Simulated PDF page content */}
        <div
          className="absolute inset-4 flex flex-col items-center justify-start gap-3 p-4"
          style={{
            background: "linear-gradient(180deg, #fff 0%, #fafafa 100%)",
          }}
        >
          <div className="h-8 w-full rounded bg-primary/10" />
          <div className="h-4 w-full rounded bg-muted-foreground/10" />
          <div className="h-4 w-3/4 rounded bg-muted-foreground/10" />
          <div className="h-4 w-full rounded bg-muted-foreground/10" />
          <div className="h-4 w-5/6 rounded bg-muted-foreground/10" />
          <div className="mt-4 h-12 w-full rounded border border-primary/20 bg-primary/5" />
          <div className="h-4 w-full rounded bg-muted-foreground/10" />
          <div className="h-4 w-2/3 rounded bg-muted-foreground/10" />
        </div>
        {/* Page shadow */}
        <div className="absolute right-4 bottom-0 left-4 h-4 rounded-full bg-black/5 blur-lg" />
      </div>
    </div>
  )
}

/**
 * 2. Search Preview - Search bar with live results dropdown
 */
function SearchPreview() {
  return (
    <div className="flex h-full flex-col gap-3">
      {/* Search input */}
      <div className="relative">
        <label htmlFor="search-preview" className="sr-only">
          Search notes
        </label>
        <svg
          className="absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground/50"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          id="search-preview"
          type="text"
          placeholder="Search notes, subjects, topics..."
          defaultValue="physics class 12 ray optics"
          className="h-12 w-full rounded-lg border border-border/30 bg-muted/50 pr-4 pl-11 text-sm placeholder:text-muted-foreground/50"
          readOnly
        />
        <kbd className="absolute top-1/2 right-3 -translate-y-1/2 rounded border border-border/30 bg-muted/50 px-2 py-0.5 font-mono text-xs text-muted-foreground">
          ⌘K
        </kbd>
      </div>

      {/* Live results dropdown */}
      <div className="mt-2 flex-1 overflow-hidden rounded-lg border border-border/30 bg-muted/30">
        <div className="border-b border-border/30 p-3 text-xs text-muted-foreground">
          Showing results for &quot;physics class 12&quot;
        </div>
        <div className="max-h-64 space-y-1 overflow-y-auto p-2">
          <SearchResultItem
            title="Ray Optics & Optical Instruments"
            subject="Physics"
            grade="Class 12"
            pages={24}
            downloads={1240}
            highlighted={true}
          />
          <SearchResultItem
            title="Electromagnetic Induction"
            subject="Physics"
            grade="Class 12"
            pages={18}
            downloads={980}
          />
          <SearchResultItem
            title="Wave Optics - Interference & Diffraction"
            subject="Physics"
            grade="Class 12"
            pages={32}
            downloads={756}
          />
          <SearchResultItem
            title="Alternating Current Circuits"
            subject="Physics"
            grade="Class 12"
            pages={28}
            downloads={642}
          />
          <SearchResultItem
            title="Semiconductor Electronics"
            subject="Physics"
            grade="Class 12"
            pages={22}
            downloads={510}
          />
        </div>
      </div>
    </div>
  )
}

function SearchResultItem({
  title,
  subject,
  grade,
  pages,
  downloads,
  highlighted = false,
}: {
  title: string
  subject: string
  grade: string
  pages: number
  downloads: number
  highlighted?: boolean
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 transition-colors",
        highlighted ? "bg-primary/5" : "hover:bg-muted/50"
      )}
    >
      <div className="flex h-20 w-14 shrink-0 items-center justify-center rounded border border-border/50 bg-white">
        <svg
          className="size-5 text-muted-foreground/30"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{title}</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          <span className="rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary">
            {subject}
          </span>
          <span className="rounded bg-muted-foreground/10 px-1.5 py-0.5 text-xs text-muted-foreground">
            {grade}
          </span>
        </div>
      </div>
      <div className="text-right text-xs text-muted-foreground">
        <div className="flex items-center justify-end gap-1">
          <svg
            className="size-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          {downloads.toLocaleString()}
        </div>
        <div className="mt-0.5">{pages}p</div>
      </div>
    </div>
  )
}

/**
 * 3. Note Details Preview - Note header with metadata
 */
export function NoteDetailsPreview() {
  return (
    <div className="flex h-full flex-col gap-3">
      {/* Note header */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            Physics
          </span>
          <span className="rounded-full bg-muted-foreground/10 px-3 py-1 text-sm text-muted-foreground">
            Class 12
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
            Optics
          </span>
        </div>
        <h4 className="text-lg leading-snug font-medium">
          Ray Optics & Optical Instruments
        </h4>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          Complete notes covering reflection, refraction, lenses, mirrors, and
          optical instruments with solved examples and diagrams.
        </p>
      </div>

      {/* Metadata grid */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <MetaItem
          icon={
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          }
          label="Pages"
          value="24"
        />
        <MetaItem
          icon={
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
          }
          label="Downloads"
          value="1,240"
        />
        <MetaItem
          icon={
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16a4 4 0 0 1 0-8" />
              <line x1="12" y1="8" x2="12" y2="4" />
            </svg>
          }
          label="Views"
          value="3,420"
        />
        <MetaItem
          icon={
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          }
          label="Shared by"
          value="Dr. Anish K."
        />
      </div>

      {/* Action bar */}
      <div className="flex gap-2 pt-2">
        <button className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
          <svg
            className="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          View PDF
        </button>
        <button className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium transition-colors hover:bg-muted">
          <svg
            className="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          Share
        </button>
      </div>
    </div>
  )
}

function MetaItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border/30 bg-muted/50 p-3">
      <span className="text-muted-foreground">{icon}</span>
      <div className="flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium">{value}</p>
      </div>
    </div>
  )
}

/**
 * 4. Saved Notes Preview - Sidebar with folders
 */
export function SavedNotesPreview() {
  return (
    <div className="flex h-full flex-col gap-3">
      {/* Toolbar */}
      <div className="flex items-center justify-between rounded-lg border border-border/30 bg-muted/50 px-2 py-2">
        <span className="text-sm font-medium text-muted-foreground">
          Saved Notes
        </span>
        <button
          className="flex size-8 items-center justify-center rounded-lg border border-border/50 bg-background transition-colors hover:bg-muted"
          aria-label="New folder"
        >
          <svg
            className="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>

      {/* Folder list */}
      <div className="flex-1 space-y-1 overflow-y-auto p-1">
        <SavedFolder name="Physics Finals Prep" count={12} active />
        <SavedFolder name="Chemistry Reference" count={8} />
        <SavedFolder name="Math Formulas" count={15} />
        <SavedFolder name="Biology Diagrams" count={6} />
        <SavedFolder name="English Literature" count={4} />
        <div className="border-t border-border/30 pt-2" />
        <SavedFolder name="Exam 2024" count={22} />
        <SavedFolder name="Quick Revision" count={10} />
      </div>

      {/* Empty state hint */}
      <div className="py-4 text-center text-xs text-muted-foreground/60">
        Drag notes here to save them
      </div>
    </div>
  )
}

function SavedFolder({
  name,
  count,
  active = false,
}: {
  name: string
  count: number
  active?: boolean
}) {
  return (
    <div
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition-colors",
        active
          ? "bg-primary/5 text-primary"
          : "text-muted-foreground hover:bg-muted/50"
      )}
    >
      <svg
        className="size-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
      </svg>
      <span className="flex-1 truncate text-sm font-medium">{name}</span>
      <span
        className={cn(
          "rounded-full px-2 py-0.5 text-xs",
          active ? "bg-primary/20" : "bg-muted-foreground/10"
        )}
      >
        {count}
      </span>
    </div>
  )
}

/**
 * 5. Collections Preview - Collection grid with thumbnails
 */
function CollectionsPreview() {
  return (
    <div className="flex h-full flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between px-2 py-2">
        <span className="text-sm font-medium">Your Collections</span>
        <button
          className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
          aria-label="Create collection"
        >
          <svg
            className="size-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>

      {/* Collection cards */}
      <div className="grid flex-1 grid-cols-2 gap-3 p-1">
        <CollectionCardPreview
          name="Physics Finals Prep"
          noteCount={12}
          color="from-blue-500 to-blue-600"
          thumb="📐"
        />
        <CollectionCardPreview
          name="Organic Chemistry"
          noteCount={8}
          color="from-green-500 to-green-600"
          thumb="⚗️"
        />
        <CollectionCardPreview
          name="Calculus Reference"
          noteCount={15}
          color="from-orange-500 to-orange-600"
          thumb="∫"
        />
        <CollectionCardPreview
          name="Biology Diagrams"
          noteCount={6}
          color="from-pink-500 to-pink-600"
          thumb="🧬"
        />
      </div>
    </div>
  )
}

function CollectionCardPreview({
  name,
  noteCount,
  color,
  thumb,
}: {
  name: string
  noteCount: number
  color: string
  thumb: string
}) {
  return (
    <div
      className="group relative flex flex-col justify-between overflow-hidden rounded-xl bg-(--color) bg-linear-to-br p-4"
      style={{ background: color }}
    >
      <div className="text-4xl opacity-20 transition-opacity group-hover:opacity-30">
        {thumb}
      </div>
      <div className="relative z-10">
        <p className="truncate font-medium text-white">{name}</p>
        <p className="mt-1 text-sm text-white/70">{noteCount} notes</p>
      </div>
      <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
    </div>
  )
}

/**
 * 6. Dashboard Preview - Stats cards + mini chart
 */
function DashboardPreview() {
  return (
    <div className="flex h-full flex-col gap-3">
      {/* Stats row */}
      <div className="grid grid-cols-2 gap-2">
        <StatCard
          label="Notes Shared"
          value="12"
          trend="+3 this month"
          color="blue"
        />
        <StatCard
          label="Total Downloads"
          value="4,820"
          trend="+12% vs last month"
          color="green"
        />
        <StatCard
          label="Total Views"
          value="7,200"
          trend="Steady"
          color="orange"
        />
        <StatCard
          label="Subjects"
          value="5"
          trend="Physics, Chem, Math..."
          color="purple"
        />
      </div>

      {/* Mini chart */}
      <div className="relative flex-1 rounded-lg border border-border/30 bg-muted/50 p-4">
        <div className="mb-3 text-sm font-medium">Downloads (Last 30 days)</div>
        <div className="flex h-32 items-end justify-between gap-1.5 px-1">
          {[
            12, 19, 8, 24, 15, 31, 18, 22, 14, 28, 20, 26, 16, 33, 24, 29, 18,
            35, 22, 38, 25, 40, 28, 42, 30, 38, 32, 36, 28, 34,
          ].map((height, i) => (
            <div
              key={i}
              className="max-w-6 flex-1 origin-bottom rounded-t bg-primary/60 transition-all hover:scale-y-110 hover:bg-primary"
              style={{ height: `${Math.max(height, 4)}%` }}
            />
          ))}
        </div>
        <div className="absolute right-0 bottom-0 left-0 h-px bg-border/50" />
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  trend,
  color,
}: {
  label: string
  value: string
  trend: string
  color: string
}) {
  const colors = {
    blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    green: "bg-green-500/10 text-green-600 dark:text-green-400",
    orange: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    purple: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
  }
  return (
    <div className="rounded-lg border border-border/30 bg-muted/50 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{trend}</p>
      <div
        className={cn(
          "mt-2 h-1.5 rounded-full",
          colors[color as keyof typeof colors]
        )}
      />
    </div>
  )
}

/**
 * 7. QR Sharing Preview - QR modal with note preview
 */
function QRSharingPreview() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      {/* Modal backdrop */}
      <div className="w-full max-w-sm">
        {/* QR Code */}
        <div className="rounded-xl border border-border/30 bg-white p-6 shadow-lg">
          <div className="mb-4 text-center">
            <p className="mb-2 text-sm text-muted-foreground">
              Scan to open note
            </p>
            <h4 className="text-sm font-medium">Ray Optics - Class 12</h4>
          </div>
          {/* QR Code placeholder */}
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-border/30 bg-white p-4">
            <div className="relative z-10 grid grid-cols-5 gap-1">
              {[
                1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1,
                1, 0, 1, 1,
              ].map((cell, i) => (
                <div
                  key={i}
                  className={cn(
                    "aspect-square",
                    cell ? "bg-black" : "bg-white"
                  )}
                />
              ))}
            </div>
            {/* Center logo */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-white">
                <svg
                  className="size-4 text-primary"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              </div>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="flex-1 rounded-lg bg-primary py-2 text-sm font-medium text-primary-foreground">
              Download QR
            </button>
            <button className="flex-1 rounded-lg border border-border bg-background py-2 text-sm font-medium">
              Copy Link
            </button>
          </div>
        </div>

        {/* Preview of note card */}
        <div className="mt-3 rounded-lg border border-border/30 bg-muted/50 p-3 text-center text-xs text-muted-foreground">
          Shared via: opennotes.org/n/ray-optics-12
        </div>
      </div>
    </div>
  )
}

/**
 * 8. Profiles Preview - Contributor profile card
 */
function ProfilesPreview() {
  return (
    <div className="flex h-full flex-col gap-3">
      {/* Profile header */}
      <div className="flex flex-col items-center gap-3 p-4 text-center">
        <div className="relative">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-purple-600 text-2xl font-bold text-white">
            AK
          </div>
          <div
            className="absolute right-1 bottom-1 h-5 w-5 rounded-full border-2 border-background bg-green-500"
            aria-label="Verified"
          />
        </div>
        <div>
          <h4 className="font-medium">Anish Kumar</h4>
          <p className="text-sm text-muted-foreground">
            @anishk · Verified Contributor
          </p>
        </div>
        <p className="max-w-xs text-sm text-muted-foreground">
          Physics teacher sharing Class 11-12 notes. 8+ years teaching
          experience.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 px-4">
        <ProfileStat label="Notes" value="127" />
        <ProfileStat label="Downloads" value="18.4K" />
        <ProfileStat label="Views" value="42K" />
      </div>

      {/* Badges */}
      <div className="flex flex-wrap justify-center gap-2 px-4">
        <BadgeIcon name="Top Contributor" color="gold" />
        <BadgeIcon name="Physics Expert" color="blue" />
        <BadgeIcon name="Verified" color="green" />
      </div>

      {/* Recent notes */}
      <div className="flex-1 space-y-2 overflow-y-auto px-4 pb-4">
        <ProfileNote
          title="Ray Optics & Optical Instruments"
          subject="Physics"
          downloads={1240}
        />
        <ProfileNote
          title="Electromagnetic Induction"
          subject="Physics"
          downloads={980}
        />
        <ProfileNote title="Wave Optics" subject="Physics" downloads={756} />
        <ProfileNote
          title="Semiconductor Electronics"
          subject="Physics"
          downloads={510}
        />
      </div>
    </div>
  )
}

function ProfileStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border/30 bg-muted/50 p-2 text-center">
      <p className="text-lg font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function BadgeIcon({ name, color }: { name: string; color: string }) {
  const colors = {
    gold: "bg-gradient-to-r from-amber-400 to-amber-600 text-white",
    blue: "bg-gradient-to-r from-blue-400 to-blue-600 text-white",
    green: "bg-gradient-to-r from-green-400 to-green-600 text-white",
  }
  return (
    <span
      className={cn(
        "rounded-full px-3 py-1 text-xs font-medium",
        colors[color as keyof typeof colors]
      )}
    >
      {name}
    </span>
  )
}

function ProfileNote({
  title,
  subject,
  downloads,
}: {
  title: string
  subject: string
  downloads: number
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border/30 bg-muted/50 px-3 py-2 transition-colors hover:bg-muted">
      <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded border border-border/50 bg-white">
        <svg
          className="size-4 text-muted-foreground/30"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground">{subject}</p>
      </div>
      <div className="text-right text-xs text-muted-foreground">
        <svg
          className="inline size-3"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        {downloads.toLocaleString()}
      </div>
    </div>
  )
}

// ;<motion.article
//   style={{
//     gridColumn: `span ${feature.colSpan}`,
//     gridRow: `span ${feature.rowSpan}`,
//   }}
//   className="relative isolate overflow-hidden rounded-2xl bg-muted/30"
//   role="listitem"
// >
//   <div className="relative h-full w-full" aria-hidden="true">
//     <FeatureUIPreview featureId={feature.id} />
//   </div>
// </motion.article>
