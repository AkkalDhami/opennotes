"use client"

import { useState, type KeyboardEvent } from "react"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { Download01Icon, EyeIcon, TrendingUp } from "@hugeicons/core-free-icons"

import { StatusBadge } from "@/components/profile/status-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import type { ContributionListItem } from "@/types/contribution"
import { SubHeading } from "@/components/ui/sub-heading"
import { formatDate } from "@/utils/format-date"
import { Route } from "next"
import { getSubjectName } from "@/utils/get-edu-name"

interface ActivityTopNotesProps {
  notes: ContributionListItem[]
}

function noteHref(note: ContributionListItem): Route {
  if (note.status === "PUBLISHED") {
    return `/profile/browse-notes/${note.slug}` as Route
  }
  return `/profile/contributions/${note.id}/preview` as Route
}

function getEngagementRate(note: ContributionListItem): number {
  return note.viewCount > 0
    ? Math.round((note.downloadCount / note.viewCount) * 100)
    : 0
}

export function ActivityTopNotes({ notes }: ActivityTopNotesProps) {
  const [activeTab, setActiveTab] = useState("views")
  // Sort by views and get top 10
  const topByViews = [...notes]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 10)

  // Sort by downloads and get top 10
  const topByDownloads = [...notes]
    .sort((a, b) => b.downloadCount - a.downloadCount)
    .slice(0, 10)

  // Sort by engagement rate (downloads/views) - minimum 10 views
  const topByEngagement = [...notes]
    .filter((n) => n.viewCount >= 10)
    .sort((a, b) => getEngagementRate(b) - getEngagementRate(a))
    .slice(0, 10)

  const tabs = [
    { id: "views", label: "Most Viewed", icon: EyeIcon, data: topByViews },
    {
      id: "downloads",
      label: "Most Downloaded",
      icon: Download01Icon,
      data: topByDownloads,
    },
    {
      id: "engagement",
      label: "Highest Engagement",
      icon: TrendingUp,
      data: topByEngagement,
    },
  ]
  const activeTabData = tabs.find((tab) => tab.id === activeTab) ?? tabs[0]

  function handleTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return

    event.preventDefault()
    const currentIndex = tabs.findIndex((tab) => tab.id === activeTab)
    const direction = event.key === "ArrowRight" ? 1 : -1
    const nextIndex = (currentIndex + direction + tabs.length) % tabs.length
    const nextTab = tabs[nextIndex]

    setActiveTab(nextTab.id)
    document.getElementById(`activity-top-notes-tab-${nextTab.id}`)?.focus()
  }

  return (
    <section className="space-y-3">
      <SubHeading as="h3">Top Performing Notes</SubHeading>

      <div
        className="flex flex-wrap gap-2 border-b pb-2"
        role="tablist"
        aria-label="Top performing notes sort"
        onKeyDown={handleTabKeyDown}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`activity-top-notes-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={tab.id === activeTab}
            aria-controls="activity-top-notes-panel"
            tabIndex={tab.id === activeTab ? 0 : -1}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              tab.id === activeTab
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted/50"
            }`}
          >
            <HugeiconsIcon
              icon={tab.icon}
              size={14}
              color="currentColor"
              strokeWidth={2}
              className="mr-1.5 inline size-3.5"
            />
            {tab.label}
          </button>
        ))}
      </div>

      <div
        id="activity-top-notes-panel"
        role="tabpanel"
        aria-labelledby={`activity-top-notes-tab-${activeTabData.id}`}
        tabIndex={0}
      >
        {activeTabData.data.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            {activeTabData.id === "engagement"
              ? "Notes need at least 10 views to appear here"
              : "No data available"}
          </div>
        ) : (
          <ScrollArea className="w-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8">#</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">
                    {activeTabData.id === "views" && "Views"}
                    {activeTabData.id === "downloads" && "Downloads"}
                    {activeTabData.id === "engagement" && "Engagement"}
                  </TableHead>
                  {activeTabData.id === "engagement" && (
                    <TableHead className="text-right">Views</TableHead>
                  )}
                  {activeTabData.id === "engagement" && (
                    <TableHead className="text-right">Downloads</TableHead>
                  )}
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeTabData.data.map((note, index) => {
                  const engagementRate = getEngagementRate(note)

                  return (
                    <TableRow key={note.id} className="max-w-20 space-y-0">
                      <TableCell className="text-sm font-medium text-muted-foreground tabular-nums">
                        {index + 1}
                      </TableCell>
                      <TableCell className="max-w-65">
                        <Link
                          href={noteHref(note)}
                          className="block truncate text-base font-medium text-foreground underline-offset-2 hover:underline"
                        >
                          {note.title}
                        </Link>
                        <p className="line-clamp-1 overflow-hidden text-sm text-muted-foreground">
                          {note.description}
                        </p>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {getSubjectName(note.subject)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={note.status} />
                      </TableCell>
                      <TableCell className="text-right font-medium text-muted-foreground tabular-nums">
                        {activeTabData.id === "engagement"
                          ? `${engagementRate}%`
                          : activeTabData.id === "views"
                            ? note.viewCount.toLocaleString()
                            : note.downloadCount.toLocaleString()}
                      </TableCell>
                      {activeTabData.id === "engagement" && (
                        <>
                          <TableCell className="text-right text-muted-foreground tabular-nums">
                            {note.viewCount.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground tabular-nums">
                            {note.downloadCount.toLocaleString()}
                          </TableCell>
                        </>
                      )}
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(note.createdAt)}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        )}
      </div>
    </section>
  )
}
