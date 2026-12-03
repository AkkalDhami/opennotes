"use client"

import { useCallback, useTransition } from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Download01Icon,
  EyeIcon,
  CalendarIcon,
  File01Icon,
  ArrowUpRight01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Calendar04Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons"

import { StatusBadge } from "@/components/profile/status-badge"
import { DateFilterSelect } from "@/components/profile/date-filter-select"
import { slugToTitle } from "@/utils/slug"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import type {
  // UserActivityNote,
  ActivityGroup,
  UserActivityFilters,
  ActivityDateFilter,
} from "@/lib/user/get-user-activity"

import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
} from "@/components/reui/timeline"
import type { SelectRootChangeEventDetails } from "@base-ui/react/select"
import { Route } from "next"

interface PaginationInfo {
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  totalNotes: number
}

interface ActivityTimelineProps {
  groups: ActivityGroup[]
  pagination: PaginationInfo
  filters: UserActivityFilters
}

export const DATE_FILTER_OPTIONS: {
  value: ActivityDateFilter
  label: string
  icon: typeof Calendar04Icon
}[] = [
  { value: "all", label: "All time", icon: Calendar04Icon },
  { value: "year", label: "This year", icon: Calendar04Icon },
  { value: "month", label: "This month", icon: Calendar04Icon },
  { value: "day", label: "Today", icon: Calendar04Icon },
]

function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor(diff / (1000 * 60))

  if (days > 0) {
    return `${days}d ago`
  }
  if (hours > 0) {
    return `${hours}h ago`
  }
  if (minutes > 0) {
    return `${minutes}m ago`
  }
  return "Just now"
}

export function ActivityTimeline({
  groups,
  pagination,
  filters,
}: ActivityTimelineProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()

  const totalNotes = pagination.totalNotes
  const { page, pageSize, totalCount, totalPages } = pagination

  const currentDateFilter = (filters.dateFilter ??
    "all") as ActivityDateFilter | null
  // const currentDateValue =
  //   filters.dateValue ??
  //   (currentDateFilter !== "all" && currentDateFilter !== null
  //     ? getDefaultDateValue(currentDateFilter)
  //     : "")

  const hasActiveFilters =
    (currentDateFilter !== "all" && currentDateFilter !== null) ||
    (filters.status && filters.status !== "ALL") ||
    Boolean(filters.subject)

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString())

      for (const [key, value] of Object.entries(updates)) {
        if (value && value !== "ALL" && value.length > 0) {
          params.set(key, value)
        } else {
          params.delete(key)
        }
      }

      // Reset page when filters change
      if (
        updates.dateFilter ||
        updates.dateValue ||
        updates.status ||
        updates.subject
      ) {
        params.delete("page")
      }

      const query = params.toString()
      startTransition(() => {
        router.push(`${pathname}?${query}` as Route)
      })
    },
    [pathname, router, searchParams]
  )

  const handleDateFilterChange = (
    value: ActivityDateFilter | null,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _eventDetails: SelectRootChangeEventDetails
  ) => {
    if (value === "all" || value === null) {
      updateParams({ dateFilter: null, dateValue: null })
    } else {
      updateParams({ dateFilter: value, dateValue: getDefaultDateValue(value) })
    }
  }

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString())
    if (newPage > 1) {
      params.set("page", String(newPage))
    } else {
      params.delete("page")
    }
    const query = params.toString()
    startTransition(() => {
      router.push(`${pathname}?${query}` as Route)
    })
  }

  const clearFilters = () => {
    updateParams({
      dateFilter: null,
      dateValue: null,
      status: null,
      subject: null,
    })
  }

  if (groups.length === 0 && totalCount === 0) {
    return (
      <section className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold">Activity Timeline</h2>
            <span className="text-sm text-muted-foreground">0 notes</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DateFilterSelect
              value={currentDateFilter}
              onChange={handleDateFilterChange}
              className="w-auto"
            />
          </div>
        </div>
        <div className="rounded-2xl border bg-muted/30 p-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <HugeiconsIcon
              icon={File01Icon}
              size={32}
              color="currentColor"
              strokeWidth={1.5}
              className="text-muted-foreground/50"
            />
          </div>
          <h3 className="text-lg font-medium text-foreground">
            No activity yet
          </h3>
          <p className="mx-auto mt-1 max-w-xs text-muted-foreground">
            Your notes will appear here once you create them.
          </p>
          <Link
            href="/profile/contribute"
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            Share your first note
            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              size={14}
              color="currentColor"
              strokeWidth={2}
              className="size-4"
            />
          </Link>
        </div>
      </section>
    )
  }

  // Flatten all notes with their group index for step calculation
  const flattenedNotes = groups.flatMap((group, groupIndex) =>
    group.notes.map((note, noteIndex) => ({
      note,
      groupLabel: group.label,
      groupDate: group.date,
      step: groupIndex * 100 + noteIndex + 1,
      isFirstInGroup: noteIndex === 0,
    }))
  )

  return (
    <section className="space-y-6">
      {/* Header with filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold">Activity Timeline</h2>
          <span className="text-sm text-muted-foreground">
            {totalNotes} note{totalNotes !== 1 ? "s" : ""}
            {totalCount > totalNotes && ` (${totalCount} total)`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date filter quick select */}
          <DateFilterSelect
            value={currentDateFilter}
            onChange={handleDateFilterChange}
            className="w-auto"
          />

          {/* Clear filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5"
              onClick={clearFilters}
            >
              <HugeiconsIcon
                icon={Cancel01Icon}
                size={12}
                color="currentColor"
                strokeWidth={2}
                className="size-3.5"
              />
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Timeline */}
      <Timeline defaultValue={0} orientation="vertical">
        <TimelineContent className="space-y-6">
          {flattenedNotes.map(
            ({ note, groupLabel, groupDate, step, isFirstInGroup }) => (
              <TimelineItem key={note.id} step={step} className="relative">
                <TimelineSeparator />

                {isFirstInGroup && (
                  <TimelineHeader className="mb-2">
                    <TimelineDate
                      dateTime={groupDate.toISOString().split("T")[0]}
                      className="inline-flex items-center gap-1.5 rounded-full bg-muted/50 px-3 py-1 text-sm font-medium text-foreground"
                    >
                      <HugeiconsIcon
                        icon={CalendarIcon}
                        size={11}
                        color="currentColor"
                        strokeWidth={2}
                        className="text-muted-foreground"
                      />
                      {groupLabel}
                    </TimelineDate>
                    <p className="mt-1 ml-5 text-xs text-muted-foreground">
                      {groups.find(
                        (g) => g.date.toISOString() === groupDate.toISOString()
                      )?.notes.length ?? 0}{" "}
                      note
                      {groups.find(
                        (g) => g.date.toISOString() === groupDate.toISOString()
                      )?.notes.length !== 1
                        ? "s"
                        : ""}
                    </p>
                  </TimelineHeader>
                )}

                <TimelineIndicator className="border-primary/20 bg-background group-data-completed/timeline-item:border-primary" />

                <div className="group-data-[orientation=vertical]/timeline:ms-8 group-data-[orientation=vertical]/timeline:mt-1">
                  <article className="rounded-xl border bg-card p-4 transition-all duration-200 hover:border-primary/20 hover:shadow-sm">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <Link
                          href={
                            note.status === "PUBLISHED"
                              ? `/notes/${note.slug}`
                              : `/profile/contributions/${note.id}`
                          }
                          target={
                            note.status === "PUBLISHED" ? "_blank" : undefined
                          }
                          className="line-clamp-1 block font-medium text-foreground underline-offset-2 hover:text-primary hover:underline"
                        >
                          {note.title}
                        </Link>

                        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <HugeiconsIcon
                              icon={File01Icon}
                              size={11}
                              color="currentColor"
                              strokeWidth={2}
                              className="size-3 text-muted-foreground/70"
                            />
                            {slugToTitle(note.subject)}
                          </span>
                          <StatusBadge status={note.status} />
                          <span className="flex items-center gap-1.5">
                            <HugeiconsIcon
                              icon={EyeIcon}
                              size={11}
                              color="currentColor"
                              strokeWidth={2}
                              className="size-3 text-muted-foreground/70"
                            />
                            {note.viewCount.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <HugeiconsIcon
                              icon={Download01Icon}
                              size={11}
                              color="currentColor"
                              strokeWidth={2}
                              className="size-3 text-muted-foreground/70"
                            />
                            {note.downloadCount.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-2 sm:w-auto">
                        <time
                          className="text-xs font-medium whitespace-nowrap text-muted-foreground"
                          dateTime={note.createdAt.toISOString()}
                        >
                          {formatRelativeTime(note.createdAt)}
                        </time>
                        <Link
                          href={
                            note.status === "PUBLISHED"
                              ? `/notes/${note.slug}`
                              : `/profile/contributions/${note.id}`
                          }
                          target={
                            note.status === "PUBLISHED" ? "_blank" : undefined
                          }
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
                        >
                          View
                          <HugeiconsIcon
                            icon={ArrowUpRight01Icon}
                            size={12}
                            color="currentColor"
                            strokeWidth={2.5}
                            className="size-3.5"
                          />
                        </Link>
                      </div>
                    </div>
                  </article>
                </div>
              </TimelineItem>
            )
          )}
        </TimelineContent>
      </Timeline>

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          className="flex items-center justify-center gap-2"
          aria-label="Pagination"
        >
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => handlePageChange(page - 1)}
            aria-label="Previous page"
          >
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              size={16}
              color="currentColor"
              strokeWidth={2}
              className="size-4"
            />
          </Button>

          <div className="flex items-center gap-1">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum: number
              if (totalPages <= 5) {
                pageNum = i + 1
              } else if (page <= 3) {
                pageNum = i + 1
              } else if (page >= totalPages - 2) {
                pageNum = totalPages - 4 + i
              } else {
                pageNum = page - 2 + i
              }

              return (
                <Button
                  key={pageNum}
                  variant={page === pageNum ? "default" : "outline"}
                  size="sm"
                  className="h-8 min-w-9"
                  onClick={() => handlePageChange(pageNum)}
                  aria-label={`Page ${pageNum}`}
                  aria-current={page === pageNum ? "page" : undefined}
                >
                  {pageNum}
                </Button>
              )
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            disabled={page === totalPages}
            onClick={() => handlePageChange(page + 1)}
            aria-label="Next page"
          >
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              size={16}
              color="currentColor"
              strokeWidth={2}
              className="size-4"
            />
          </Button>
        </nav>
      )}

      {/* Results info */}
      <p className="text-center text-sm text-muted-foreground">
        Showing {Math.min(pageSize, totalNotes)} of {totalCount} note
        {totalCount !== 1 ? "s" : ""}
        {page > 1 && ` (page ${page} of ${totalPages})`}
      </p>
    </section>
  )
}

function getDefaultDateValue(dateFilter: ActivityDateFilter): string {
  const now = new Date()
  switch (dateFilter) {
    case "day":
      return now.toISOString().split("T")[0]
    case "month":
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
    case "year":
      return String(now.getFullYear())
    default:
      return ""
  }
}
