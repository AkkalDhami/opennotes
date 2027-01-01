import { calculateContributorScore, type ContributorMetrics } from "./scoring"
import { syncContributorBadges } from "./badges"
import { getContributorRank } from "./get-contributor-rank"
import { contributorStats, db, notes } from "@/db"
import { and, eq, sql } from "drizzle-orm"

export interface ContributorSummary extends ContributorMetrics {
  rank: number | null
}

export async function syncContributorAchievements(
  userId: string
): Promise<ContributorMetrics> {
  const metrics = await calculateContributorScore(userId)
  const [lastContribution] = await db
    .select({ publishedAt: sql<Date | null>`max(${notes.publishedAt})` })
    .from(notes)
    .where(and(eq(notes.contributorId, userId), eq(notes.status, "PUBLISHED")))

  const calculatedAt = new Date()
  await db
    .insert(contributorStats)
    .values({
      userId,
      noteCount: metrics.publishedNotes,
      downloadCount: metrics.downloads,
      viewCount: metrics.views,
      uniqueSubjectCount: metrics.distinctSubjects,
      totalScore: metrics.score,
      qualityScore: Math.round(metrics.score * 0.35 * 10) / 10,
      impactScore: Math.round(metrics.downloads * 0.15 * 10) / 10,
      consistencyScore: metrics.activeMonths * 12,
      lastContributionAt: lastContribution?.publishedAt ?? null,
      calculatedAt,
      updatedAt: calculatedAt,
    })
    .onConflictDoUpdate({
      target: contributorStats.userId,
      set: {
        noteCount: metrics.publishedNotes,
        downloadCount: metrics.downloads,
        viewCount: metrics.views,
        uniqueSubjectCount: metrics.distinctSubjects,
        totalScore: metrics.score,
        qualityScore: Math.round(metrics.score * 0.35 * 10) / 10,
        impactScore: Math.round(metrics.downloads * 0.15 * 10) / 10,
        consistencyScore: metrics.activeMonths * 12,
        lastContributionAt: lastContribution?.publishedAt ?? null,
        calculatedAt,
        updatedAt: calculatedAt,
      },
    })

  const rank = await getContributorRank(userId)
  await syncContributorBadges(userId, metrics, rank?.rank === 1)
  return metrics
}

/** Alias matching the naming used in the spec's §11 recalculation flow. */
export const recalculateContributor = syncContributorAchievements

/** Full dashboard/profile view: metrics + current rank in one call. */
export async function getContributorSummary(
  userId: string
): Promise<ContributorSummary> {
  const [metrics, rank] = await Promise.all([
    calculateContributorScore(userId),
    getContributorRank(userId),
  ])
  return { ...metrics, rank: rank?.rank ?? null }
}
