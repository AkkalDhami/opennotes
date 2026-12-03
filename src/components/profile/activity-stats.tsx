"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import {
  File01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Alert02Icon,
  Download01Icon,
  ViewIcon,
  TrendingUp,
} from "@hugeicons/core-free-icons"
import { IconSvgElement } from "@hugeicons/react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { ContributionStats } from "@/types/contribution"

interface ActivityStatsProps {
  stats: ContributionStats
}

interface StatCardConfig {
  label: string
  value: number
  icon: IconSvgElement
  accentClassName?: string
  trend?: number // positive/negative percentage
  description: string
}

export function ActivityStats({ stats }: ActivityStatsProps) {
  const avgViewsPerNote =
    stats.published > 0 ? Math.round(stats.totalViews / stats.published) : 0
  const avgDownloadsPerNote =
    stats.published > 0 ? Math.round(stats.totalDownloads / stats.published) : 0
  const engagementRate =
    stats.totalViews > 0
      ? Math.round((stats.totalDownloads / stats.totalViews) * 100)
      : 0

  const cards: StatCardConfig[] = [
    {
      label: "Total Notes",
      value: stats.total,
      icon: File01Icon,
      description: "All contributions",
    },
    {
      label: "Published",
      value: stats.published,
      icon: CheckmarkCircle02Icon,
      accentClassName: "text-success",
      description: "Visible to students",
    },
    {
      label: "Pending Review",
      value: stats.pendingReview,
      icon: Clock01Icon,
      accentClassName: "text-warning",
      description: "Awaiting moderation",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      icon: Alert02Icon,
      accentClassName: "text-destructive",
      description: "Not approved",
    },
    {
      label: "Total Views",
      value: stats.totalViews,
      icon: ViewIcon,
      description: `Avg ${avgViewsPerNote} per note`,
    },
    {
      label: "Total Downloads",
      value: stats.totalDownloads,
      icon: Download01Icon,
      description: `Avg ${avgDownloadsPerNote} per note`,
    },
    {
      label: "Engagement Rate",
      value: engagementRate,
      icon: TrendingUp,
      accentClassName: "text-primary",
      description: "Downloads / Views %",
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      {cards.map((card) => (
        <Card
          key={card.label}
          className="border-0 p-4 transition-colors hover:border-primary/20"
        >
          <CardContent className="flex flex-col gap-2 p-0">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {card.label}
              </span>
              <HugeiconsIcon
                icon={card.icon}
                size={16}
                color="currentColor"
                strokeWidth={2}
                className={cn(
                  "size-4 text-muted-foreground",
                  card.accentClassName
                )}
              />
            </div>
            <p className="text-2xl font-semibold text-foreground tabular-nums">
              {card.value.toLocaleString()}
              {card.label === "Engagement Rate" && "%"}
            </p>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
