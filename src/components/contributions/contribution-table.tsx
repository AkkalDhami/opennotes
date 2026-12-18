"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import { Download01Icon } from "@hugeicons/core-free-icons"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatusBadge } from "@/components/profile/status-badge"
import { ContributionActionsMenu } from "@/components/contributions/contribution-actions-menu"
import { ContributionListItem } from "@/types/contribution"
import Link from "next/link"
import { Route } from "next"
import {
  getEducationLevelName,
  getSubjectName,
  getCourseName,
} from "@/utils/get-edu-name"

interface ContributionTableProps {
  contributions: ContributionListItem[]
}

export function ContributionTable({ contributions }: ContributionTableProps) {
  return (
    <div className="max-w-full overflow-x-auto rounded-lg border p-4">
      <Table>
        <TableHeader>
          <TableRow className="py-2 hover:bg-background">
            <TableHead>Note</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead>Education</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Views</TableHead>
            <TableHead>Downloads</TableHead>
            {/* <TableHead>Created</TableHead> */}
            <TableHead className="w-10 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {contributions.map((contribution) => (
            <TableRow key={contribution.id}>
              <TableCell className="max-w-xs">
                <div className="space-y-0.5">
                  <Link
                    href={`/profile/notes/${contribution.id}` as Route}
                    className="line-clamp-1 truncate font-medium text-foreground underline-offset-2 hover:text-primary hover:underline"
                  >
                    {contribution.title}
                  </Link>
                  {contribution.description ? (
                    <p className="truncate text-xs text-muted-foreground">
                      {contribution.description}
                    </p>
                  ) : null}
                </div>
              </TableCell>
              <TableCell className="text-sm text-foreground/80">
                {getSubjectName(contribution.subject)}
              </TableCell>
              <TableCell className="text-sm text-foreground/80">
                {getEducationLevelName(contribution.educationLevel)}
                {contribution.course
                  ? ` · ${getCourseName(contribution.course)}`
                  : ""}
              </TableCell>
              <TableCell>
                <StatusBadge status={contribution.status} />
              </TableCell>
              <TableCell className="text-sm text-muted-foreground tabular-nums">
                {contribution.viewCount.toLocaleString()}
              </TableCell>
              <TableCell className="text-center text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <HugeiconsIcon
                    icon={Download01Icon}
                    size={14}
                    color="currentColor"
                    strokeWidth={2}
                    className="size-3.5 text-muted-foreground"
                  />
                  {contribution.downloadCount.toLocaleString()}
                </span>
              </TableCell>
              {/* <TableCell className="text-sm text-muted-foreground">
                {formatDate(contribution.createdAt)}
              </TableCell> */}
              <TableCell className="text-right">
                <ContributionActionsMenu contribution={contribution} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
