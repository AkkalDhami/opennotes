"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"
import { ContributorSort } from "@/lib/admin/queries"
import { Route } from "next"

const LABEL_MAP: Record<ContributorSort, string> = {
  contributions: "Most Points",
  "most-downloads": "Most Downloads",
  "most-views": "Most Views",
  "most-notes": "Most Notes",
  "most-bookmarks": "Most Bookmarks",
  recent: "Recently Joined",
  name: "Name A-Z",
  "name-desc": "Name Z-A",
}

const OPTIONS = Object.entries(LABEL_MAP) as [ContributorSort, string][]

export function ContributorSortSelect() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const current =
    (searchParams.get("sort") as ContributorSort | null) ?? "contributions"

  function handleChange(next: ContributorSort | null) {
    const params = new URLSearchParams(searchParams.toString())
    if (next === null || next === "contributions") {
      params.delete("sort")
    } else {
      params.set("sort", next)
    }
    params.delete("page")
    router.push(`${pathname}?${params.toString()}` as Route)
  }

  return (
    <Select value={current} onValueChange={handleChange}>
      <SelectTrigger aria-label="Sort contributors" className="w-52">
        <span className="truncate">
          <span className="text-muted-foreground">Sort by: </span>
          {LABEL_MAP[current] ?? "Most Points"}
        </span>
      </SelectTrigger>
      <SelectContent>
        {OPTIONS.map(([value, label]) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
