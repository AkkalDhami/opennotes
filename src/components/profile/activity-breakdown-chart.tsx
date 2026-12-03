"use client"

import {
  EChartsBarChart,
  type ChartConfig,
} from "@/components/evilcharts/charts/echarts-bar-chart"
import { SubHeading } from "@/components/ui/sub-heading"
import type { ContributionListItem } from "@/types/contribution"
import { getSubjectName } from "@/utils/get-edu-name"

interface ActivityBreakdownChartProps {
  notes: ContributionListItem[]
}

export function ActivityBreakdownChart({ notes }: ActivityBreakdownChartProps) {
  // Group by subject
  const subjectStats = notes.reduce((acc, note) => {
    const subject = note.subject || "Uncategorized"
    if (!acc[subject]) {
      acc[subject] = {
        subject,
        count: 0,
        views: 0,
        downloads: 0,
        published: 0,
      }
    }
    acc[subject].count++
    acc[subject].views += note.viewCount
    acc[subject].downloads += note.downloadCount
    if (note.status === "PUBLISHED") acc[subject].published++
    return acc
  }, {} as Record<string, { subject: string; count: number; views: number; downloads: number; published: number }>)

  const data = Object.values(subjectStats)
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)
    .map((item) => ({
      subject: getSubjectName(item.subject),
      notes: item.count,
      views: item.views,
      downloads: item.downloads,
      published: item.published,
      engagementRate: item.views > 0 ? Math.round((item.downloads / item.views) * 100) : 0,
    }))

  const config = {
    notes: {
      label: "Notes",
      colors: { light: ["#3b82f6"], dark: ["#60a5fa"] },
    },
    views: {
      label: "Views",
      colors: { light: ["#10b981"], dark: ["#34d399"] },
    },
    downloads: {
      label: "Downloads",
      colors: { light: ["#f59e0b"], dark: ["#fbbf24"] },
    },
    engagementRate: {
      label: "Engagement %",
      colors: { light: ["#8b5cf6"], dark: ["#a78bfa"] },
    },
  } satisfies ChartConfig

  const totalNotes = data.reduce((sum, d) => sum + d.notes, 0)
  const totalViews = data.reduce((sum, d) => sum + d.views, 0)
  const totalDownloads = data.reduce((sum, d) => sum + d.downloads, 0)

  if (data.length === 0) {
    return (
      <section className="space-y-3">
        <SubHeading as="h3">Subject Breakdown</SubHeading>
        <div className="rounded-lg border bg-muted/30 p-8 text-center">
          <p className="text-muted-foreground">No data available yet</p>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SubHeading as="h3">Subject Breakdown</SubHeading>
          <SubHeading>Performance across your top subjects</SubHeading>
        </div>
        <div className="flex gap-4 text-sm">
          <div className="space-y-1">
            <span className="block text-muted-foreground">Total Notes</span>
            <strong>{totalNotes}</strong>
          </div>
          <div className="space-y-1">
            <span className="block text-muted-foreground">Total Views</span>
            <strong>{totalViews.toLocaleString()}</strong>
          </div>
          <div className="space-y-1">
            <span className="block text-muted-foreground">Total Downloads</span>
            <strong>{totalDownloads.toLocaleString()}</strong>
          </div>
        </div>
      </div>
      <EChartsBarChart
        data={data}
        config={config}
        xDataKey="subject"
        className="h-64 w-full sm:h-80"
        enableHoverHighlight
      >
        <EChartsBarChart.Grid />
        <EChartsBarChart.XAxis dataKey="subject" />
        <EChartsBarChart.YAxis />
        <EChartsBarChart.Tooltip />
        <EChartsBarChart.Legend align="left" />
        <EChartsBarChart.Bar dataKey="notes" variant="gradient" />
        <EChartsBarChart.Bar dataKey="views" variant="gradient" />
        <EChartsBarChart.Bar dataKey="downloads" variant="gradient" />
      </EChartsBarChart>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted-foreground border-b">
              <th className="pb-2 pr-4">Subject</th>
              <th className="pb-2 pr-4 tabular-nums">Notes</th>
              <th className="pb-2 pr-4 tabular-nums">Published</th>
              <th className="pb-2 pr-4 tabular-nums">Views</th>
              <th className="pb-2 pr-4 tabular-nums">Downloads</th>
              <th className="pb-2 pr-4 tabular-nums">Engagement</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item) => (
              <tr key={item.subject} className="border-b border-muted/50">
                <td className="py-2 pr-4 font-medium">{item.subject}</td>
                <td className="py-2 pr-4 tabular-nums text-muted-foreground">{item.notes}</td>
                <td className="py-2 pr-4 tabular-nums text-success">{item.published}</td>
                <td className="py-2 pr-4 tabular-nums text-muted-foreground">{item.views.toLocaleString()}</td>
                <td className="py-2 pr-4 tabular-nums text-muted-foreground">{item.downloads.toLocaleString()}</td>
                <td className="py-2 pr-4 tabular-nums text-primary font-medium">{item.engagementRate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}