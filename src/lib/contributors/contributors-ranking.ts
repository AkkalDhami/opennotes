import "server-only"

import { db, users } from "@/db"
import { inArray } from "drizzle-orm"
import { getContributorLeaderboard } from "./get-contributor-rank"

export interface ContributorRanking {
  rank: number
  userId: string
  name: string
  username: string
  avatarUrl: string | null

  publishedNotes: number
  downloads: number
  views: number
  score: number
  bookmarks: number
}

export async function getContributorsRanking(
  limit = 12
): Promise<ContributorRanking[]> {
  const ranked = await getContributorLeaderboard(limit)
  if (ranked.length === 0) return []

  const userRows = await db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      avatarUrl: users.avatarUrl,
    })
    .from(users)
    .where(
      inArray(
        users.id,
        ranked.map((contributor) => contributor.contributorId)
      )
    )

  const usersById = new Map(userRows.map((user) => [user.id, user]))

  return ranked.flatMap((contributor) => {
    const user = usersById.get(contributor.contributorId)
    if (!user) return []

    return [
      {
        rank: contributor.rank,
        userId: contributor.contributorId,
        name: user.name,
        username: user.username,
        avatarUrl: user.avatarUrl,
        publishedNotes: contributor.publishedNotes,
        downloads: contributor.downloads,
        views: contributor.views,
        score: contributor.score,
        bookmarks: contributor.bookmarks,
      },
    ]
  })
}
