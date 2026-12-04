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
  Cancel01Icon,
} from "@hugeicons/core-free-icons"

import { StatusBadge } from "@/components/profile/status-badge"
import { DateFilterSelect } from "@/components/profile/date-filter-select"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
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
  TimelineTitle,
} from "@/components/reui/timeline"
import type { SelectRootChangeEventDetails } from "@base-ui/react/select"
import { Route } from "next"
import { getSubjectName } from "@/utils/get-edu-name"
import { formatExactNumber } from "@/utils/format"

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

  const hrefForPage = (targetPage: number) => {
    const params = new URLSearchParams(searchParams.toString())
    if (targetPage > 1) {
      params.set("page", String(targetPage))
    } else {
      params.delete("page")
    }

    const query = params.toString()
    return query ? `${pathname}?${query}` : pathname
  }

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return

    startTransition(() => {
      router.push(hrefForPage(newPage) as Route)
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

  if (groups.length === 0) {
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
        <div className="rounded-xl border border-dashed bg-muted/20 px-6 py-10 text-center sm:px-10">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
            <HugeiconsIcon
              icon={File01Icon}
              size={24}
              color="currentColor"
              strokeWidth={1.5}
              className="text-muted-foreground"
            />
          </div>
          <h3 className="text-base font-semibold text-foreground">
            {hasActiveFilters
              ? "No notes match these filters"
              : "No activity yet"}
          </h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {hasActiveFilters
              ? "Try changing the date or clearing the active filters."
              : "Your contributions will appear here once you share your first note."}
          </p>
          {hasActiveFilters ? (
            <Button
              variant="outline"
              size="sm"
              className="mt-5"
              onClick={clearFilters}
            >
              Clear filters
            </Button>
          ) : (
            <Link
              href="/profile/contribute"
              className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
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
          )}
        </div>
      </section>
    )
  }

  // Flatten the date groups for one ReUI timeline item per note.
  const flattenedNotes = groups.flatMap((group) =>
    group.notes.map((note, noteIndex) => ({
      note,
      group,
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
      <Timeline defaultValue={0} orientation="vertical" className="min-w-0">
        {flattenedNotes.map(({ note, group, isFirstInGroup }, index) => (
          <TimelineItem
            key={note.id}
            step={index + 1}
            className="min-w-0 pb-5 last:pb-0"
          >
            <TimelineSeparator />
            <TimelineIndicator />
            {isFirstInGroup && (
              <TimelineHeader className="mb-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <TimelineDate
                    dateTime={group.date.toISOString().split("T")[0]}
                    className="mb-0 inline-flex h-auto items-center gap-1.5 text-sm text-muted-foreground max-sm:h-auto"
                  >
                    <HugeiconsIcon
                      icon={CalendarIcon}
                      size={16}
                      color="currentColor"
                      strokeWidth={2}
                      className="size-4"
                    />
                    {group.label}
                  </TimelineDate>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {group.notes.length} note
                  {group.notes.length !== 1 ? "s" : ""}
                </p>
              </TimelineHeader>
            )}

            <TimelineContent className="text-foreground">
              <article className="min-w-0">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-2">
                    <TimelineTitle className="line-clamp-2 leading-5">
                      <Link
                        href={
                          note.status === "PUBLISHED"
                            ? `/notes/${note.slug}`
                            : `/profile/contributions/${note.id}`
                        }
                        target={
                          note.status === "PUBLISHED" ? "_blank" : undefined
                        }
                        rel={
                          note.status === "PUBLISHED"
                            ? "noopener noreferrer"
                            : undefined
                        }
                        className="underline-offset-2 hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        {note.title}
                      </Link>
                    </TimelineTitle>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground sm:text-sm">
                      <span className="inline-flex items-center gap-1.5">
                        <HugeiconsIcon
                          icon={File01Icon}
                          size={14}
                          color="currentColor"
                          strokeWidth={2}
                          className="size-3.5"
                        />
                        {getSubjectName(note.subject)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <HugeiconsIcon
                          icon={EyeIcon}
                          size={14}
                          color="currentColor"
                          strokeWidth={2}
                          className="size-3.5"
                        />
                        {formatExactNumber(note.viewCount)} views
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <HugeiconsIcon
                          icon={Download01Icon}
                          size={14}
                          color="currentColor"
                          strokeWidth={2}
                          className="size-3.5"
                        />
                        {formatExactNumber(note.downloadCount)} downloads
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <StatusBadge status={note.status} />
                    <time
                      className="text-xs whitespace-nowrap text-muted-foreground"
                      dateTime={note.createdAt.toISOString()}
                    >
                      {formatRelativeTime(note.createdAt)}
                    </time>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link
                    href={
                      note.status === "PUBLISHED"
                        ? `/notes/${note.slug}`
                        : `/profile/contributions/${note.id}`
                    }
                    target={note.status === "PUBLISHED" ? "_blank" : undefined}
                    rel={
                      note.status === "PUBLISHED"
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-sm px-1 text-sm font-medium text-muted-foreground underline-offset-2 hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    View note
                    <HugeiconsIcon
                      icon={ArrowUpRight01Icon}
                      size={14}
                      color="currentColor"
                      strokeWidth={2}
                      className="size-4"
                    />
                  </Link>
                </div>
              </article>
            </TimelineContent>
          </TimelineItem>
        ))}
      </Timeline>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href={hrefForPage(Math.max(1, page - 1))}
                onClick={(event) => {
                  event.preventDefault()
                  handlePageChange(page - 1)
                }}
                aria-disabled={page <= 1}
                tabIndex={page <= 1 ? -1 : undefined}
                className={page <= 1 ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>

            {getPageWindow(page, totalPages).map((entry, index) =>
              entry === "ellipsis" ? (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              ) : (
                <PaginationItem key={entry}>
                  <PaginationLink
                    href={hrefForPage(entry)}
                    isActive={entry === page}
                    onClick={(event) => {
                      event.preventDefault()
                      handlePageChange(entry)
                    }}
                  >
                    {entry}
                  </PaginationLink>
                </PaginationItem>
              )
            )}

            <PaginationItem>
              <PaginationNext
                href={hrefForPage(Math.min(totalPages, page + 1))}
                onClick={(event) => {
                  event.preventDefault()
                  handlePageChange(page + 1)
                }}
                aria-disabled={page >= totalPages}
                tabIndex={page >= totalPages ? -1 : undefined}
                className={
                  page >= totalPages ? "pointer-events-none opacity-50" : ""
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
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

function getPageWindow(
  current: number,
  total: number
): (number | "ellipsis")[] {
  const pages = new Set<number>([1, total])
  for (let pageNumber = current - 1; pageNumber <= current + 1; pageNumber++) {
    if (pageNumber >= 1 && pageNumber <= total) pages.add(pageNumber)
  }

  const sortedPages = Array.from(pages).sort((a, b) => a - b)
  const window: (number | "ellipsis")[] = []

  for (let index = 0; index < sortedPages.length; index++) {
    const pageNumber = sortedPages[index]
    if (index > 0 && pageNumber - sortedPages[index - 1] > 1) {
      window.push("ellipsis")
    }
    window.push(pageNumber)
  }

  return window
}
