import { describe, expect, it } from "vitest"

import { evaluateContributorBadges } from "@/lib/contributors/badges"
import type { ContributorMetrics } from "@/lib/contributors/scoring"

const EMPTY_METRICS: ContributorMetrics = {
  publishedNotes: 0,
  downloads: 0,
  views: 0,
  bookmarks: 0,
  activeMonths: 0,
  distinctSubjects: 0,
  score: 0,
  tier: 0,
  tierLabel: "Unranked",
}

describe("evaluateContributorBadges", () => {
  it("awards only badges whose published contribution metrics qualify", () => {
    expect(
      evaluateContributorBadges({
        ...EMPTY_METRICS,
        publishedNotes: 5,
        downloads: 99,
      })
    ).toEqual(["first-contribution", "5-published-notes"])
  })

  it("awards download, consistency, subject, and tier badges at their thresholds", () => {
    expect(
      evaluateContributorBadges({
        ...EMPTY_METRICS,
        publishedNotes: 1,
        downloads: 10_000,
        activeMonths: 3,
        distinctSubjects: 3,
        tier: 5,
      })
    ).toEqual(
      expect.arrayContaining([
        "first-contribution",
        "100-downloads",
        "1000-downloads",
        "10000-downloads",
        "multi-subject-contributor",
        "consistent-contributor",
        "top-contributor",
      ])
    )
  })

  it("does not award milestone badges before their thresholds", () => {
    expect(
      evaluateContributorBadges({
        ...EMPTY_METRICS,
        publishedNotes: 4,
        downloads: 99,
        activeMonths: 2,
        distinctSubjects: 2,
        tier: 4,
      })
    ).toEqual(["first-contribution"])
  })

  it("awards the top contributor badge to the current leaderboard leader", () => {
    expect(
      evaluateContributorBadges(
        {
          ...EMPTY_METRICS,
          publishedNotes: 1,
          tier: 1,
        },
        true
      )
    ).toEqual(["first-contribution", "top-contributor"])
  })

  it("does not award the top contributor badge to other contributors", () => {
    expect(
      evaluateContributorBadges(
        {
          ...EMPTY_METRICS,
          publishedNotes: 1,
          tier: 1,
        },
        false
      )
    ).not.toContain("top-contributor")
  })
})
