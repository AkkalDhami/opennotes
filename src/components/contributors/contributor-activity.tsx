"use client"

import { useState } from "react"

import {
  EChartsHeatmapChart,
  type ChartConfig,
  type HeatmapSelection,
} from "@/components/evilcharts/charts/echarts-heatmap-chart"
import type { ContributionActivity as ContributionActivityType } from "@/types/contributor"
import { SubHeading } from "@/components/ui/sub-heading"
import { formatDate } from "@/utils/format-date"
import { ActivityYearSelector } from "@/components/profile/activity-year-selector"

interface ContributorActivityProps {
  activity: ContributionActivityType
}

const config = {
  contributions: {
    label: "Contributions",
    colors: {
      light: ["#9be9a8", "#40c463", "#30a14e", "#216e39"],
      dark: ["#0e4429", "#006d32", "#26a641", "#39d353"],
    },
  },
} satisfies ChartConfig

function contributionLabel(count: number): string {
  return count === 1 ? "1 contribution" : `${count} contributions`
}

export function ContributorActivity({ activity }: ContributorActivityProps) {
  const [selection, setSelection] = useState<HeatmapSelection | null>(null)
  const data = activity.days
    .filter((day) => day.count > 0)
    .map((day) => ({ date: day.date, value: day.count }))

  return (
    <section
      aria-labelledby="contributor-activity-heading"
      className="flex min-w-0 flex-col gap-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-0">
          <SubHeading
            as="h3"
            id="contributor-activity-heading"
            className="text-lg font-medium tracking-tight"
          >
            Contribution activity
          </SubHeading>
          <SubHeading>
            Published-note activity throughout {activity.year}
          </SubHeading>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <ActivityYearSelector year={activity.year} />
          <dl className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Contributions</dt>
              <dd className="font-semibold tabular-nums">
                {activity.totalContributions.toLocaleString("en-US")}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Active days</dt>
              <dd className="font-semibold tabular-nums">
                {activity.activeDays.toLocaleString("en-US")}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Best streak</dt>
              <dd className="font-semibold tabular-nums">
                {activity.longestStreak.toLocaleString("en-US")}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div
        role="img"
        aria-label={`Contribution heatmap for ${activity.year}: ${contributionLabel(
          activity.totalContributions
        )}, ${activity.activeDays} active days, longest streak ${activity.longestStreak} days.`}
        className="no-scrollbar min-w-0 scroll-fade-x overflow-x-auto"
      >
        <EChartsHeatmapChart
          data={data}
          config={config}
          range={activity.year}
          weekStart="sunday"
          renderer="svg"
          thresholds={[1, 3, 6]}
          onSelectionChange={setSelection}
          className="min-h-56 w-full min-w-208 overflow-y-hidden"
        >
          <EChartsHeatmapChart.Cell dataKey="contributions" isClickable />
          <EChartsHeatmapChart.MonthLabel />
          <EChartsHeatmapChart.DayLabel />
          <EChartsHeatmapChart.Tooltip
            valueFormatter={(value) => contributionLabel(value)}
          />
          <EChartsHeatmapChart.Legend
            align="right"
            lessLabel="Less"
            moreLabel="More"
          />
        </EChartsHeatmapChart>
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {selection
            ? `${contributionLabel(selection.value)} on ${formatDate(
                new Date(selection.date),
                {
                  dateStyle: "long",
                }
              )}`
            : activity.totalContributions > 0
              ? "Select a day to inspect its contributions."
              : "No contribution activity yet this year."}
        </p>
      </div>
    </section>
  )
}
