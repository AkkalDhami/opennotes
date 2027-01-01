"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Route } from "next"

import {
  ACTIVITY_YEARS,
  type ActivityYear,
} from "@/constants/activity.constants"
import { cn } from "@/lib/utils"

export function ActivityYearSelector({ year }: { year: number }) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  function selectYear(nextYear: ActivityYear) {
    if (nextYear === year) return

    const params = new URLSearchParams(searchParams.toString())
    params.set("year", String(nextYear))

    router.replace(`${pathname}?${params.toString()}` as Route, {
      scroll: false,
    })
  }

  return (
    <div
      role="group"
      aria-label="Activity year"
      className="inline-flex rounded-full border bg-muted/40 p-1"
    >
      {ACTIVITY_YEARS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={year === option}
          onClick={() => selectYear(option)}
          className={cn(
            "min-w-20 rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            year === option
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          {option}
        </button>
      ))}
    </div>
  )
}
