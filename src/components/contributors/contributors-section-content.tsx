"use client"

import Link from "next/link"

import { Button } from "@/components/ui/button"
import { TopContributors } from "@/components/admin/contributors/top-contributors"
import { ContributorRanking } from "@/lib/contributors/contributors-ranking"

interface ContributorsSectionContentProps {
  contributors: ContributorRanking[]
  admin?: boolean
  home?: boolean
  showOpenSpot?: boolean
}

export function ContributorsSectionContent({
  contributors,
  admin = false,
  home = false,
  showOpenSpot = false,
}: ContributorsSectionContentProps) {
  if (contributors.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
        <div className="space-y-1.5">
          <h2
            id="top-contributors-heading"
            className="font-medium text-card-foreground"
          >
            No contributors yet.
          </h2>
          <p className="text-sm text-muted-foreground">
            Be one of the first people to share knowledge with the community.
          </p>
        </div>
        <div>
          <Button
            nativeButton={false}
            render={<Link href="/contribution">Share Your Notes</Link>}
          ></Button>
        </div>
      </div>
    )
  }

  return (
    <TopContributors
      contributors={contributors}
      home={home}
      admin={admin}
      showOpenSpot={showOpenSpot}
      reveal={home}
    />
  )
}
