"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"

import type { NoteSort } from "@/types/contributor"
import type { Route } from "next"

interface ContributorNotesPaginationProps {
  username: string
  currentPage: number
  totalPages: number
}

interface ContributorNotesSortProps {
  username: string
  currentSort: NoteSort
}

const SORT_OPTIONS: { value: NoteSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "most_downloaded", label: "Most Downloaded" },
  { value: "most_viewed", label: "Most Viewed" },
]

function useContributorNotesHref() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  return function buildHref(overrides: { page?: number; sort?: NoteSort }) {
    const params = new URLSearchParams(searchParams.toString())
    if (overrides.page !== undefined) params.set("page", String(overrides.page))
    if (overrides.sort !== undefined) params.set("sort", overrides.sort)

    const query = params.toString()
    return query ? `${pathname}?${query}` : pathname
  }
}

export function ContributorNotesSort({
  username,
  currentSort,
}: ContributorNotesSortProps) {
  const router = useRouter()
  const buildHref = useContributorNotesHref()

  function changeSort(value: string | null) {
    const sort = SORT_OPTIONS.find((option) => option.value === value)?.value
    if (sort) {
      router.push(buildHref({ sort, page: 1 }) as Route, { scroll: false })
    }
  }

  return (
    <Select value={currentSort} onValueChange={changeSort}>
      <SelectTrigger
        className="w-full sm:w-44"
        aria-label={`Sort notes by @${username}`}
      >
        <SelectValue>
          {SORT_OPTIONS.find((option) => option.value === currentSort)?.label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {SORT_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function ContributorNotesPagination({
  username,
  currentPage,
  totalPages,
}: ContributorNotesPaginationProps) {
  const buildHref = useContributorNotesHref()

  if (totalPages <= 1) return null

  return (
    <nav
      aria-label={`Notes pagination for @${username}`}
      className="flex flex-wrap items-center justify-center gap-3"
    >
      <Button
        variant="outline"
        size="sm"
        render={
          <Link
            href={buildHref({ page: currentPage - 1 }) as Route}
            aria-disabled={currentPage <= 1}
          >
            Previous
          </Link>
        }
        disabled={currentPage <= 1}
      ></Button>

      <span className="text-sm text-muted-foreground tabular-nums">
        Page {currentPage} of {totalPages}
      </span>

      <Button
        variant="outline"
        size="sm"
        disabled={currentPage >= totalPages}
        render={
          <Link
            href={buildHref({ page: currentPage + 1 }) as Route}
            aria-disabled={currentPage >= totalPages}
          >
            Next
          </Link>
        }
      ></Button>
    </nav>
  )
}
