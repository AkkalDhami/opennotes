import { HugeiconsIcon } from "@hugeicons/react"
import { Award01Icon } from "@hugeicons/core-free-icons"

import type { ContributorRank } from "@/types/contributor"

interface ContributorRankBadgeProps {
  rank: ContributorRank
}

export function ContributorRankBadge({ rank }: ContributorRankBadgeProps) {
  if (!rank?.rank) return null

  return (
    <div className="flex gap-2 text-muted-foreground sm:items-center">
      <HugeiconsIcon
        icon={Award01Icon}
        size={14}
        color="currentColor"
        strokeWidth={2}
        className="mt-[calc(1lh-1.2rem)] sm:mt-0"
      />
      <span>
        Ranked <span className="font-medium text-foreground">#{rank.rank}</span>
        {rank.totalContributors
          ? ` among ${rank.totalContributors.toLocaleString()} OpenNotes contributors`
          : " among OpenNotes contributors"}
      </span>
    </div>
  )
}
