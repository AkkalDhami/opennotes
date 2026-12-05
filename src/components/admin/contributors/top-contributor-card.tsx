"use client"

import Link from "next/link"
import { motion } from "motion/react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getInitials } from "@/utils/get-initials"
import { Rank, RankMedal } from "@/components/shared/rank-medal"
import { cn } from "@/lib/utils"
import { BadgeCheckFilled } from "./contributor-card"
import { Route } from "next"
import { HugeiconsIcon } from "@hugeicons/react"
import { ChampionIcon } from "@hugeicons/core-free-icons"
import { ContributorRanking } from "@/lib/contributors/contributors-ranking"
import { Tilt } from "@/components/ui/tilt"
import { formatCompactNumber, formatNoteMeta } from "@/utils/format"

type PodiumRank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

interface ContributorCardProps {
  contributor: ContributorRanking
  admin?: boolean
  animateEntrance?: boolean
}

const PODIUM_WASH: Record<PodiumRank, string> = {
  1: "from-amber-100 dark:from-amber-500/10",
  2: "from-slate-100 dark:from-slate-500/10",
  3: "from-orange-100 dark:from-orange-500/10",
  4: "from-blue-100 dark:from-blue-500/10",
  5: "from-blue-100 dark:from-blue-500/10",
  6: "from-blue-100 dark:from-blue-500/10",
  7: "from-blue-100 dark:from-blue-500/10",
  8: "from-blue-100 dark:from-blue-500/10",
  9: "from-blue-100 dark:from-blue-500/10",
  10: "from-blue-100 dark:from-blue-500/10",
}

const PODIUM_RING: Record<PodiumRank, string> = {
  1: "ring-amber-500/70", // Gold
  2: "ring-slate-400/70", // Silver
  3: "ring-orange-700/70", // Bronze
  4: "ring-violet-500/70",
  5: "ring-blue-500/70",
  6: "ring-cyan-500/70",
  7: "ring-emerald-500/70",
  8: "ring-teal-500/70",
  9: "ring-indigo-500/70",
  10: "ring-rose-500/70",
}

function isPodiumRank(rank?: Rank): rank is PodiumRank {
  return rank != null && rank >= 1 && rank <= 10
}

export function TopContributorCard({
  contributor: {
    username,
    name,
    score,
    avatarUrl,
    rank,
    downloads,
    publishedNotes,
    bookmarks,
    // views,
  },
  admin = false,
  animateEntrance = true,
}: ContributorCardProps) {
  const podiumRank = isPodiumRank(rank) ? rank : undefined
  const isFeatured = Boolean(podiumRank)
  const isRanked = Boolean(rank) && !isFeatured

  return (
    <Link
      href={
        admin
          ? (`/admin/contributors/${username}` as Route)
          : `/contributors/${username}`
      }
      className="group block h-full rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
    >
      <Tilt isRevese>
        <CardEntrance animate={animateEntrance}>
          <div className="relative h-full overflow-hidden rounded-lg bg-primary/5 p-5 transition-colors group-hover:bg-primary/10">
            {podiumRank && (
              <div
                className={cn(
                  "pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b to-transparent",
                  PODIUM_WASH[podiumRank]
                )}
              />
            )}

            {isRanked && (
              <div className="absolute top-3 right-5 z-10">
                <RankMedal rank={rank!} size={40} showLabel={false} />
              </div>
            )}

            {podiumRank && (
              <RankMedal
                rank={podiumRank}
                size={60}
                showLabel={false}
                className="absolute right-3 bottom-3 opacity-80"
              />
            )}
            {podiumRank && (
              <div
                className={cn(
                  "font-headingg absolute top-3 right-4 z-10 flex items-center gap-2 text-sm font-medium"
                )}
              >
                <div className="flex items-center gap-1.5">
                  <HugeiconsIcon
                    icon={ChampionIcon}
                    size={16}
                    strokeWidth={2}
                  />
                  <span>{formatCompactNumber(score)} points</span>
                </div>
              </div>
            )}
            <div className={cn("relative z-10 mt-0 flex flex-col", "gap-3")}>
              <div className="relative space-y-3">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Avatar
                      className={cn(
                        "size-12 sm:size-14",
                        podiumRank &&
                          cn(
                            "ring-2 ring-offset-2 ring-offset-background",
                            PODIUM_RING[podiumRank]
                          )
                      )}
                    >
                      <AvatarImage
                        src={avatarUrl ?? undefined}
                        alt={`${name}'s avatar`}
                      />
                      <AvatarFallback
                        className={
                          "text-2xl font-semibold text-foreground sm:text-3xl"
                        }
                      >
                        {getInitials(name)}
                      </AvatarFallback>
                    </Avatar>

                    <span
                      className={cn(
                        "absolute -right-1 bottom-0.5 flex items-center justify-center rounded-full bg-background",
                        "size-6 p-0.5"
                      )}
                    >
                      <BadgeCheckFilled className="text-blue-600" />
                    </span>
                  </div>

                  <div className="space-y-0">
                    <p className="text-lg font-medium text-foreground">
                      {name}
                    </p>
                    <p className="text-muted-foreground">@{username}</p>
                  </div>
                </div>

                <p className="flex w-[80%] flex-wrap items-center gap-1.5 text-sm text-muted-foreground tabular-nums">
                  {formatNoteMeta([
                    publishedNotes
                      ? `${formatCompactNumber(publishedNotes)} notes`
                      : null,
                    downloads
                      ? `${formatCompactNumber(downloads)} downloads`
                      : null,
                    // views ? `${views} views` : null,
                    bookmarks
                      ? `${formatCompactNumber(bookmarks)} bookmarks`
                      : null,
                  ])}
                </p>
              </div>
            </div>
          </div>
        </CardEntrance>
      </Tilt>
    </Link>
  )
}

function CardEntrance({
  animate,
  children,
}: {
  animate: boolean
  children: React.ReactNode
}) {
  if (!animate) return <div className="h-full">{children}</div>

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 24,
      }}
      className="h-full"
    >
      {children}
    </motion.div>
  )
}
