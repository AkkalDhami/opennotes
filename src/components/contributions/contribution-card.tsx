"use client"

import Link from "next/link"
import { Route } from "next"
import { HugeiconsIcon } from "@hugeicons/react"
import { Calendar04Icon } from "@hugeicons/core-free-icons"

import { Card, CardContent } from "@/components/ui/card"
import { StatusBadge } from "@/components/profile/status-badge"
import { ContributionActionsMenu } from "@/components/contributions/contribution-actions-menu"
import { ContributionListItem } from "@/types/contribution"
import { formatDate, formatRelativeTime } from "@/utils/format-date"
import { Tilt } from "@/components/ui/tilt"
import {
  getCategoryName,
  getCourseName,
  getEducationLevelName,
  getGradeName,
  getSubjectName,
} from "@/utils/get-edu-name"
import {
  formatCompactNumber,
  formatFileSize,
  formatNoteMeta,
} from "@/utils/format"
import { cn } from "cn"

interface ContributionCardListProps {
  contributions: ContributionListItem[]
  layout?: "stack" | "grid"
}

export function ContributionCardList({
  contributions,
  layout = "grid",
}: ContributionCardListProps) {
  return (
    <div
      className={cn(
        layout === "grid"
          ? "columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3"
          : "flex flex-col gap-3 overflow-hidden"
      )}
    >
      {contributions.map((contribution) => (
        <Tilt isRevese={true} key={contribution.id + "-tilt"}>
          <Card key={contribution.id} className="p-4 shadow-none">
            <CardContent className="space-y-0.5 p-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-0.5">
                  <Link
                    href={`/profile/notes/${contribution.id}` as Route}
                    className="line-clamp-2 text-lg font-medium text-foreground underline-offset-2 hover:text-primary hover:underline"
                  >
                    {contribution.title}
                  </Link>
                </div>
                <ContributionActionsMenu contribution={contribution} />
              </div>

              <p className="text-sm text-muted-foreground">
                {formatNoteMeta([
                  getSubjectName(contribution.subject),
                  getCategoryName(contribution.category),
                  getEducationLevelName(contribution.educationLevel),
                  getCourseName(contribution.course),
                  getGradeName(contribution.grade),
                ])}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={contribution.status} />
                <p className="text-sm text-muted-foreground lowercase">
                  {formatNoteMeta([
                    `${contribution.viewCount.toLocaleString()} view${contribution.viewCount <= 0 ? "" : "s"}`,
                    `${contribution.downloadCount.toLocaleString()} download${contribution.downloadCount <= 0 ? "" : "s"}`,
                    `${formatFileSize(contribution.fileSizeBytes || 0).toLocaleString()}`,
                    `${formatCompactNumber(contribution.pageCount || 0).toLocaleString()} page${contribution?.pageCount || 0 <= 0 ? "" : "s"}`,
                  ])}
                </p>
              </div>

              {contribution.status === "REJECTED" &&
              contribution.rejectionReason ? (
                <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-2.5">
                  <p className="text-xs font-medium text-destructive">
                    Rejection reason
                  </p>
                  <p className="text-sm text-foreground/80">
                    {contribution.rejectionReason}
                  </p>
                </div>
              ) : null}

              <p className="inline-flex items-center justify-end gap-1.5 text-sm text-muted-foreground">
                <HugeiconsIcon
                  icon={Calendar04Icon}
                  size={14}
                  color="currentColor"
                  strokeWidth={2}
                  className="size-3.5"
                />
                Submitted{" "}
                {formatDate(contribution.createdAt, {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
            </CardContent>
          </Card>
        </Tilt>
      ))}
    </div>
  )
}

export function ContributionList({
  contributions,
}: {
  contributions: ContributionListItem[]
}) {
  return (
    <>
      <ul className="border-t">
        {contributions.map((contribution) => (
          <li
            key={contribution.id}
            className="grid gap-0 border-b py-4 transition-colors md:grid-cols-[minmax(0,1fr)_auto]"
          >
            <div className="space-y-1">
              <h3 className="truncate text-lg leading-snug font-medium text-foreground">
                <Link
                  href={`/profile/notes/${contribution.id}` as Route}
                  className="underline-offset-2 hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {contribution.title}
                </Link>
              </h3>
              <p className="text-sm text-muted-foreground">
                {formatNoteMeta([
                  getEducationLevelName(contribution.educationLevel),
                  getCourseName(contribution.course),
                  getGradeName(contribution.grade),
                  getSubjectName(contribution.subject),
                  getCategoryName(contribution.category),
                ])}
              </p>
              {contribution.status === "REJECTED" &&
              contribution.rejectionReason ? (
                <p className="line-clamp-2 text-sm text-destructive">
                  {contribution.rejectionReason}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 md:h-full md:flex-col md:items-end md:justify-between">
              <div className="flex items-center gap-2">
                <StatusBadge status={contribution.status} />
                <ContributionActionsMenu contribution={contribution} />
              </div>
              <p className="text-sm text-muted-foreground lowercase">
                {formatNoteMeta([
                  `${contribution.viewCount.toLocaleString()} view${contribution.viewCount <= 0 ? "" : "s"}`,
                  `${contribution.downloadCount.toLocaleString()} download${contribution.downloadCount <= 0 ? "" : "s"}`,
                  `${formatFileSize(contribution.fileSizeBytes || 0).toLocaleString()}`,
                  `${formatCompactNumber(contribution.pageCount || 0).toLocaleString()} page${contribution?.pageCount || 0 <= 0 ? "" : "s"}`,
                ])}
              </p>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-3 md:col-start-1">
              <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <HugeiconsIcon
                  icon={Calendar04Icon}
                  size={14}
                  color="currentColor"
                  strokeWidth={2}
                  className="size-3.5"
                />
                Submitted{" "}
                {formatDate(contribution.createdAt, {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
              {contribution.status === "PUBLISHED" &&
              contribution.publishedAt ? (
                <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <HugeiconsIcon
                    icon={Calendar04Icon}
                    size={14}
                    color="currentColor"
                    strokeWidth={2}
                    className="size-3.5"
                  />
                  Published {formatRelativeTime(contribution.publishedAt)}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
