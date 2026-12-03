"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { FilterHorizontalIcon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"

import { useUrlState } from "./collection-search"
import { Label } from "@/components/ui/label"
import {
  getCourseName,
  getEducationLevelName,
  getSubjectName,
} from "@/utils/get-edu-name"
import { cn } from "@/lib/utils"
import { ALL, Opt, SearchableFilter } from "@/components/ui/searchable-filter"

export type FilterOptions = {
  levels: string[]
  courses: Opt[]
  subjects: Opt[]
  creators: Opt[]
}

const SIZES: Opt[] = [
  { value: "1-5", label: "1-5 notes" },
  { value: "6-20", label: "6-20 notes" },
  { value: "21-50", label: "21-50 notes" },
  { value: "50+", label: "50+ notes" },
]
const KEYS = ["level", "course", "subject", "creatorId", "size"] as const

export function CollectionFilters({ options }: { options: FilterOptions }) {
  const sp = useSearchParams(),
    set = useUrlState()
  const active = KEYS.filter((k) => sp.get(k))
  const [open, setOpen] = useState(active.length > 0)

  const fields: {
    key: (typeof KEYS)[number]
    label: string
    opts: Opt[]
    searchPlaceholder: string
  }[] = [
    {
      key: "level",
      label: "Education level",
      opts: options.levels.map((l) => ({
        value: l,
        label: getEducationLevelName(l) ?? l,
      })),
      searchPlaceholder: "Search levels...",
    },
    {
      key: "course",
      label: "Course",
      opts: options.courses.map((c) => ({
        value: c.value,
        label: getCourseName(c.label) ?? c.label,
      })),
      searchPlaceholder: "Search courses...",
    },
    {
      key: "subject",
      label: "Subject",
      opts: options.subjects.map((s) => ({
        value: s.value,
        label: getSubjectName(s.label) ?? s.label,
      })),
      searchPlaceholder: "Search subjects...",
    },
    {
      key: "creatorId",
      label: "Creator",
      opts: options.creators,
      searchPlaceholder: "Search creators...",
    },
    {
      key: "size",
      label: "Collection size",
      opts: SIZES,
      searchPlaceholder: "Search sizes...",
    },
  ]
  const labelOf = (k: string, v: string) =>
    fields.find((f) => f.key === k)?.opts.find((o) => o.value === v)?.label ?? v

  return (
    <div className="w-full space-y-3">
      <div
        className={cn(
          "flex w-full flex-wrap items-center gap-2",
          active.length === 0 && "lg:hidden"
        )}
      >
        <Button
          variant="outline"
          size="sm"
          className="gap-2 lg:hidden"
          aria-expanded={open}
          aria-controls="collection-filter-panel"
          onClick={() => setOpen((o) => !o)}
        >
          <HugeiconsIcon
            icon={FilterHorizontalIcon}
            size={16}
            color="currentColor"
            strokeWidth={2}
            className="size-4"
          />
          Filters{active.length > 0 && ` · ${active.length}`}
        </Button>
        {active.map((k) => (
          <button
            key={k}
            onClick={() => set({ [k]: null })}
            aria-label={`Remove filter ${labelOf(k, sp.get(k)!)}`}
            className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs"
          >
            {labelOf(k, sp.get(k)!)}
            <HugeiconsIcon
              icon={Cancel01Icon}
              size={12}
              color="currentColor"
              strokeWidth={2}
              className="size-3"
            />
          </button>
        ))}
        {active.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => set(Object.fromEntries(KEYS.map((k) => [k, null])))}
          >
            Clear all
          </Button>
        )}
      </div>
      <div
        id="collection-filter-panel"
        className={`w-full ${open ? "block" : "hidden lg:block"}`}
      >
        <div className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {fields.map((f) => (
            <div key={f.key} className="space-y-1.5 text-sm">
              <Label id={`filter-${f.key}`} className="text-muted-foreground">
                {f.label}
              </Label>
              <SearchableFilter
                value={sp.get(f.key) ?? ALL}
                onValueChange={(v) =>
                  set({ [f.key]: v === ALL ? null : (v as string) })
                }
                options={f.opts}
                placeholder={f.searchPlaceholder}
                ariaLabel={f.label}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
