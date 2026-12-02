import type {
  ContributorRank,
  ContributorStats as ContributorStatsType,
} from "@/types/contributor"
import { formatCompactNumber } from "@/lib/notes/format"
import { ContributorRankBadge } from "./contributor-rank"

interface ContributorStatsProps {
  stats: ContributorStatsType
  rank: ContributorRank
}

interface StatItem {
  label: string
  value: number
}

function formatStatValue(value: number): string {
  return formatCompactNumber(value)
}

export function ContributorStats({ stats, rank }: ContributorStatsProps) {
  const items: StatItem[] = [
    { label: "Notes", value: stats.notesCount },
    { label: "Downloads", value: stats.downloadsCount },
    { label: "Views", value: stats.viewsCount },
    { label: "Collections", value: stats.collectionsCount },
    { label: "Bookmarks", value: rank.bookmarks ?? 0 },
    { label: "Contribution points", value: rank.score ?? 0 },
  ]

  return (
    <section
      aria-label="Contributor statistics"
      className="flex flex-col gap-6"
    >
      <dl className="grid grid-cols-2 gap-6 sm:grid-cols-3">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col">
            <dd className="text-2xl font-medium tracking-tight tabular-nums">
              {formatStatValue(item.value)}
            </dd>
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
          </div>
        ))}
      </dl>

      <ContributorRankBadge rank={rank} />
    </section>
  )
}
