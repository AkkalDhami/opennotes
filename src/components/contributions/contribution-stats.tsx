"use client"

import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import {
  File01Icon,
  Download01Icon,
  ViewIcon,
  Bookmark01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"
import { CONTRIBUTOR_SCORE } from "@/constants/badge.constants"
import { formatCompactNumber } from "@/utils/format"
import { SubHeading } from "@/components/ui/sub-heading"

type MetricKey = "publishedNotes" | "downloads" | "views" | "bookmarks"

/** Only the values are passed in. Labels, icons, hints and weights are fixed below. */
export interface ContributionStatsData {
  publishedNotes: number
  downloads: number
  views: number
  bookmarks: number
  trend?: Partial<Record<MetricKey, number>>
  totalScore?: number
}

// Static config: label, hint, icon, colors, weight
const METRICS: {
  key: MetricKey
  label: string
  hint: string
  weight: number
  icon: IconSvgElement
}[] = [
  {
    key: "publishedNotes",
    label: "Published Notes",
    hint: "Total notes you've shared",
    weight: CONTRIBUTOR_SCORE.PUBLISHED_NOTE,
    icon: File01Icon,
  },
  {
    key: "downloads",
    label: "Downloads",
    hint: "Total downloads on your notes",
    weight: CONTRIBUTOR_SCORE.DOWNLOAD,
    icon: Download01Icon,
  },
  {
    key: "views",
    label: "Views",
    hint: "Total views on your notes",
    weight: CONTRIBUTOR_SCORE.VIEW,
    icon: ViewIcon,
  },
  {
    key: "bookmarks",
    label: "Bookmarks",
    hint: "Total bookmarks on your notes",
    weight: CONTRIBUTOR_SCORE.BOOKMARK,
    icon: Bookmark01Icon,
  },
]

function IconBadge({
  icon,
  size = "md",
}: {
  icon: IconSvgElement
  size?: "sm" | "md"
}) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground",
        size === "md" ? "size-10" : "size-8"
      )}
    >
      <HugeiconsIcon
        icon={icon}
        size={size === "md" ? 22 : 18}
        strokeWidth={1.8}
      />
    </span>
  )
}

export function Trend({ value }: { value?: number }) {
  if (!value) return <span className="text-sm text-muted-foreground">—</span>
  return (
    <span className="inline-flex items-center gap-0.5 text-sm font-medium text-emerald-600">
      <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} strokeWidth={2} />
      {value}
    </span>
  )
}

function StatCard({
  metric,
  value,
}: {
  metric: (typeof METRICS)[number]
  value: number
}) {
  return (
    <div className="flex flex-row items-center gap-3">
      <IconBadge icon={metric.icon} size="md" />
      <div className="flex flex-col gap-0">
        <h5 className="text-xs font-medium text-muted-foreground">
          {metric.label}
        </h5>
        <span className="text-base font-medium tracking-tight tabular-nums">
          {formatCompactNumber(value)}
        </span>
      </div>
    </div>
  )
}

export function ContributionStats({ data }: { data: ContributionStatsData }) {
  const total =
    data.totalScore ??
    Math.round(METRICS.reduce((sum, m) => sum + data[m.key] * m.weight, 0))

  return (
    <div className="mx-auto w-full max-w-md space-y-5">
      <div className="space-y-3 rounded-lg border py-3">
        <SubHeading as="h3" className="flex flex-row items-center gap-2 px-3">
          Contribution Score Breakdown
        </SubHeading>

        <div className="border-t pt-3">
          <ul className="divide-y">
            {METRICS.map((m) => (
              <li
                key={m.key}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 px-3 py-3 first:pt-0"
              >
                <IconBadge icon={m.icon} size="sm" />
                <div className="min-w-0">
                  <span className="block text-sm">{m.label}</span>
                  <span className="block text-xs wrap-break-word text-muted-foreground tabular-nums">
                    {formatCompactNumber(data[m.key])} × {m.weight}
                  </span>
                </div>
                <span className="text-right text-sm font-semibold whitespace-nowrap tabular-nums">
                  {formatCompactNumber(data[m.key] * m.weight)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t px-3 pt-3">
            <span className="text-sm font-medium text-muted-foreground">
              Total Score
            </span>
            <span className="font-mdium flex shrink-0 items-center gap-1.5 text-lg whitespace-nowrap tabular-nums">
              {formatCompactNumber(total)}
            </span>
          </div>
        </div>
      </div>
      <div className="gridd hidden grid-cols-2 gap-4 rounded-lg border p-3">
        {METRICS.map((m) => (
          <StatCard key={m.key} metric={m} value={data[m.key]} />
        ))}
      </div>
    </div>
  )
}
