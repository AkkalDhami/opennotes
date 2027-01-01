import { and, eq, inArray } from "drizzle-orm"
import { db } from "@/db"
import { badges, userBadges } from "@/db"
import { BADGE_DEFINITIONS } from "./badge-definitions"
import { ContributorMetrics } from "./scoring"

/**
 * Idempotently ensures every badge in BADGE_DEFINITIONS has a row in the
 * `badges` table. Safe to run on every deploy/startup — existing rows are
 * left untouched by slug.
 */
export async function seedBadges(): Promise<void> {
  if (BADGE_DEFINITIONS.length === 0) return

  await db
    .insert(badges)
    .values(
      BADGE_DEFINITIONS.map((b) => ({
        slug: b.slug,
        name: b.name,
        description: b.description,
        tier: b.tier,
      }))
    )
    .onConflictDoNothing({ target: badges.slug })
}

/** Which badge slugs the contributor currently qualifies for, given metrics. */
export function evaluateContributorBadges(
  metrics: ContributorMetrics,
  isTopContributor = false
): string[] {
  return BADGE_DEFINITIONS.filter((badge) =>
    badge.qualifies(metrics, isTopContributor)
  ).map((badge) => badge.slug)
}

/**
 * Reconciles `user_badges` with current qualification:
 *  - inserts badges newly qualified for
 *  - deletes badges no longer qualified for (§16 — removal must cascade
 *    down from note removal, not just gate new awards)
 *
 * Re-running this with unchanged metrics is a no-op: nothing to add, nothing
 * to remove. That's the idempotency guarantee for badges specifically.
 */
export async function syncContributorBadges(
  userId: string,
  metrics: ContributorMetrics,
  isTopContributor = false
): Promise<void> {
  const managedSlugs = BADGE_DEFINITIONS.map((badge) => badge.slug)
  if (managedSlugs.length === 0) return

  await seedBadges()

  const qualifyingSlugs = evaluateContributorBadges(metrics, isTopContributor)

  await db.transaction(async (tx) => {
    const managedBadges = await tx
      .select({ id: badges.id, slug: badges.slug })
      .from(badges)
      .where(inArray(badges.slug, managedSlugs))
    const qualifyingBadgeIds = new Set(
      managedBadges
        .filter((badge) => qualifyingSlugs.includes(badge.slug))
        .map((badge) => badge.id)
    )

    const existing = await tx
      .select({ id: userBadges.id, badgeId: userBadges.badgeId })
      .from(userBadges)
      .innerJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(
        and(eq(userBadges.userId, userId), inArray(badges.slug, managedSlugs))
      )
    const existingBadgeIds = new Set(existing.map((row) => row.badgeId))

    const toInsert = managedBadges.filter(
      (badge) =>
        qualifyingBadgeIds.has(badge.id) && !existingBadgeIds.has(badge.id)
    )
    const toDelete = existing.filter(
      (row) => !qualifyingBadgeIds.has(row.badgeId)
    )

    if (toInsert.length > 0) {
      await tx
        .insert(userBadges)
        .values(toInsert.map((badge) => ({ userId, badgeId: badge.id })))
        .onConflictDoNothing({
          target: [userBadges.userId, userBadges.badgeId],
        })
    }

    if (toDelete.length > 0) {
      await tx.delete(userBadges).where(
        inArray(
          userBadges.id,
          toDelete.map((row) => row.id)
        )
      )
    }
  })
}
