"use client"

import { EChartsHeatmapChart } from "@/components/evilcharts/charts/echarts-heatmap-chart"
import { SubHeading } from "@/components/ui/sub-heading"
import type { HeatmapDatum } from "@/components/evilcharts/charts/echarts-heatmap-chart"
import type { ContributionListItem } from "@/types/contribution"

interface ActivityHeatmapProps {
  notes: ContributionListItem[]
}

export function ActivityHeatmap({ notes }: ActivityHeatmapProps) {
  // Create heatmap data from notes
  const activityMap = new Map<string, number>()

  notes.forEach((note) => {
    const date = new Date(note.createdAt).toISOString().split("T")[0]
    activityMap.set(date, (activityMap.get(date) || 0) + 1)
  })

  const heatmapData: HeatmapDatum[] = Array.from(activityMap.entries()).map(
    ([date, value]) => ({
      date,
      value,
    })
  )

  const config = {
    contributions: {
      label: "Notes",
      colors: {
        light: ["#e0f2fe", "#7dd3fc", "#0ea5e9", "#0369a1", "#075985"],
        dark: ["#1e3a5f", "#1e4a6f", "#0c4a6e", "#075985", "#082f49"],
      },
    },
  }

  const totalContributions = heatmapData.reduce((sum, d) => sum + d.value, 0)
  const activeDays = heatmapData.length
  const currentStreak = calculateCurrentStreak(activityMap)
  const longestStreak = calculateLongestStreak(activityMap)

  if (heatmapData.length === 0) {
    return (
      <section className="space-y-3">
        <SubHeading as="h3">Contribution Calendar</SubHeading>
        <div className="rounded-lg border bg-muted/30 p-8 text-center">
          <p className="text-muted-foreground">No contributions yet</p>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SubHeading as="h3">Contribution Calendar</SubHeading>
          <SubHeading>Daily contribution activity</SubHeading>
        </div>
        <div className="flex flex-wrap gap-6 text-sm">
          <div className="space-y-1">
            <span className="block text-muted-foreground">
              Total Contributions
            </span>
            <strong className="text-foreground">{totalContributions}</strong>
          </div>
          <div className="space-y-1">
            <span className="block text-muted-foreground">Active Days</span>
            <strong className="text-foreground">{activeDays}</strong>
          </div>
          <div className="space-y-1">
            <span className="block text-muted-foreground">Current Streak</span>
            <strong className="text-success">{currentStreak} days</strong>
          </div>
          <div className="space-y-1">
            <span className="block text-muted-foreground">Longest Streak</span>
            <strong className="text-primary">{longestStreak} days</strong>
          </div>
        </div>
      </div>

      <EChartsHeatmapChart
        data={heatmapData}
        config={config}
        className="h-75 w-full"
        weekStart="monday"
        scale="quantile"
      >
        <EChartsHeatmapChart.Cell
          dataKey="contributions"
          radius={2}
          gap={3}
          isClickable
        />
        <EChartsHeatmapChart.MonthLabel />
        <EChartsHeatmapChart.DayLabel />
        <EChartsHeatmapChart.Tooltip
          dateFormatter={(date) =>
            new Date(date).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })
          }
          valueFormatter={(value) => `${value} note${value !== 1 ? "s" : ""}`}
        />
        <EChartsHeatmapChart.Legend lessLabel="Less" moreLabel="More" />
      </EChartsHeatmapChart>

      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-xs bg-foreground/10" />
          <span>No activity</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-xs bg-primary/20" />
          <span>Low</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-xs bg-primary/50" />
          <span>Medium</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-xs bg-primary/80" />
          <span>High</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-xs bg-primary" />
          <span>Very High</span>
        </div>
      </div>
    </section>
  )
}

function calculateCurrentStreak(activityMap: Map<string, number>): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let streak = 0
  const currentDate = new Date(today)

  // Check if today has activity
  const todayStr = today.toISOString().split("T")[0]
  if (!activityMap.has(todayStr)) {
    // Check yesterday
    currentDate.setDate(currentDate.getDate() - 1)
  }

  while (true) {
    const dateStr = currentDate.toISOString().split("T")[0]
    if (activityMap.has(dateStr)) {
      streak++
      currentDate.setDate(currentDate.getDate() - 1)
    } else {
      break
    }
  }

  return streak
}

function calculateLongestStreak(activityMap: Map<string, number>): number {
  if (activityMap.size === 0) return 0

  const dates = Array.from(activityMap.keys())
    .map((d) => new Date(d))
    .sort((a, b) => a.getTime() - b.getTime())

  let longest = 1
  let current = 1

  for (let i = 1; i < dates.length; i++) {
    const diff = Math.round(
      (dates[i].getTime() - dates[i - 1].getTime()) / (1000 * 60 * 60 * 24)
    )
    if (diff === 1) {
      current++
      longest = Math.max(longest, current)
    } else {
      current = 1
    }
  }

  return longest
}
