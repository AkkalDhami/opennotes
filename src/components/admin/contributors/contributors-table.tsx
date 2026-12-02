"use client"

import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { Route } from "next"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"

import type { ContributorListItem } from "@/lib/admin/queries"
import { formatDate } from "@/utils/format-date"
import { VerifiedUserAvatar } from "@/components/shared/verified-user-avatar"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCompactNumber } from "@/utils/format"
import { cn } from "@/lib/utils"

const MotionTableRow = motion.create(TableRow)

export function ContributorsTable({
  contributors,
  startRank = 1,
  currentUser,
}: {
  contributors: ContributorListItem[]
  startRank?: number
  currentUser?: Pick<ContributorListItem, "username"> | null
}) {
  const shouldReduceMotion = useReducedMotion()
  const router = useRouter()

  return (
    <Table className="min-w-240 scroll-fade-x scrollbar-thin">
      <TableCaption className="sr-only">
        Contributors ranked by contribution points, with rank, points, notes,
        downloads, bookmarks, views, top subject, and join date.
      </TableCaption>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead scope="col" className="w-16 py-4 text-center">
            Rank
          </TableHead>
          <TableHead scope="col" className="py-4">
            Contributor
          </TableHead>
          <TableHead scope="col" className="py-4 text-center">
            Points
          </TableHead>
          <TableHead scope="col" className="py-4 text-center">
            Notes
          </TableHead>
          <TableHead scope="col" className="py-4 text-center">
            Downloads
          </TableHead>
          <TableHead scope="col" className="py-4 text-center">
            Bookmarks
          </TableHead>
          <TableHead scope="col" className="py-4 text-center">
            Views
          </TableHead>
          <TableHead scope="col" className="hidden py-4 lg:table-cell">
            Joined
          </TableHead>
          <TableHead scope="col" className="w-12 py-4">
            <span className="sr-only">View profile</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {contributors.map((contributor, index) => {
          const href = `/contributors/${contributor.username}` as Route
          const rank = startRank + index
          const isCurrentUser = currentUser?.username === contributor.username

          return (
            <MotionTableRow
              key={contributor.id}
              className={cn(
                "group/contributor cursor-pointer hover:bg-transparent",
                isCurrentUser && "bg-primary/10 hover:bg-primary/10"
              )}
              onClick={(event) => {
                if (event.defaultPrevented || event.button !== 0) return

                const target = event.target
                if (!(target instanceof Element) || target.closest("a")) return
                if (window.getSelection()?.toString().trim()) return

                router.push(href)
              }}
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              whileInView={shouldReduceMotion ? undefined : { opacity: 1 }}
              viewport={{ once: true, amount: 0.4, margin: "-40px" }}
              transition={{
                duration: 0.3,
                ease: "easeOut",
                delay: shouldReduceMotion ? 0 : Math.min(index, 5) * 0.05,
              }}
            >
              <TableCell className="w-16 text-center font-heading font-medium tabular-nums">
                #{rank}
              </TableCell>

              <TableCell className="max-w-70 py-3">
                <Link
                  href={href}
                  className="flex items-center gap-3 rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
                >
                  <VerifiedUserAvatar
                    displayName={contributor.displayName}
                    avatarUrl={contributor.avatarUrl}
                    size="sm"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-foreground underline-offset-2 group-hover/contributor:text-primary group-hover/contributor:underline">
                      {contributor.displayName}
                      {isCurrentUser && (
                        <span className="ml-1.5 inline-flex items-center gap-1 rounded bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                          You
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      @{contributor.username}
                    </span>
                  </span>
                </Link>
              </TableCell>

              <TableCell className="text-center">
                <span className="inline-flex min-w-12 justify-center font-medium text-muted-foreground tabular-nums">
                  {formatCompactNumber(contributor.score)}
                </span>
              </TableCell>

              <TableCell className="text-center font-medium text-muted-foreground tabular-nums">
                <span className="inline-flex min-w-12 justify-center font-medium text-muted-foreground tabular-nums">
                  {formatCompactNumber(contributor.publishedNoteCount)}
                </span>
              </TableCell>

              <TableCell className="min-w-14 text-center text-muted-foreground tabular-nums">
                {formatCompactNumber(contributor.downloads)}
              </TableCell>

              <TableCell className="text-center text-muted-foreground tabular-nums">
                {formatCompactNumber(contributor.bookmarks)}
              </TableCell>

              <TableCell className="text-center text-muted-foreground tabular-nums">
                {formatCompactNumber(contributor.views)}
              </TableCell>

              <TableCell className="hidden text-sm text-muted-foreground lg:table-cell">
                {formatDate(contributor.joinedAt, { dateStyle: "medium" })}
              </TableCell>

              <TableCell className="text-right text-muted-foreground group-hover/contributor:text-primary">
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </TableCell>
            </MotionTableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
