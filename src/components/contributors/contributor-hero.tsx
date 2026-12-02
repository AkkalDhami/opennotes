import { Suspense } from "react"

import type { ContributorProfile, ContributorRank } from "@/types/contributor"
import { VerifiedUserAvatar } from "@/components/shared/verified-user-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { ContributorTypeLabel } from "./contributor-type-label"
import { ContributorShareDialog } from "./contributor-share-dialog"
import { ContributorCreateProfileDialog } from "./contributor-create-profile-dialog"
import { ContributorEditProfileTrigger } from "./contributor-edit-profile-form"
import { Heading } from "@/components/ui/heading"

interface ContributorHeroProps {
  contributor: ContributorProfile
  isOwnerPromise: Promise<boolean>
  rankPromise: Promise<ContributorRank>
}

async function HeroRank({
  rankPromise,
}: {
  rankPromise: Promise<ContributorRank>
}) {
  const rank = await rankPromise

  if (rank.rank <= 0) return null
  return <Heading className="text-6xl sm:text-7xl">#{rank.rank}. </Heading>
}

async function HeroOwnerActions({
  contributor,
  isOwnerPromise,
}: {
  contributor: ContributorProfile
  isOwnerPromise: Promise<boolean>
}) {
  const isOwner = await isOwnerPromise

  if (!isOwner) return null

  return contributor.hasProfile ? (
    <ContributorEditProfileTrigger contributor={contributor} />
  ) : (
    <ContributorCreateProfileDialog contributor={contributor} />
  )
}

export function ContributorHero({
  contributor,
  isOwnerPromise,
  rankPromise,
}: ContributorHeroProps) {
  const showDesignation =
    contributor.designation &&
    (contributor.type === "TEACHER" || contributor.type === "PROFESSIONAL")

  return (
    <section
      aria-labelledby="contributor-name"
      className="relative isolate overflow-hidden"
    >
      <div className="mt-4 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <Suspense
              fallback={<Skeleton className="mb-1 size-24 rounded-full" />}
            >
              <HeroRank rankPromise={rankPromise} />
            </Suspense>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-end justify-between gap-4">
                <VerifiedUserAvatar
                  avatarUrl={contributor.avatarUrl}
                  displayName={contributor.name}
                  emailVerified={true}
                  size="lg"
                />
              </div>
              <div className="space-y-1">
                <Heading id="contributor-name">{contributor.name}</Heading>

                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
                  <span className="text-muted-foreground">
                    @{contributor.username}
                  </span>
                  <span aria-hidden="true">·</span>
                  <ContributorTypeLabel type={contributor.type} />
                  {showDesignation && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{contributor.designation}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Suspense
              fallback={
                <Skeleton className="h-9 w-28 rounded-md bg-background/80" />
              }
            >
              <HeroOwnerActions
                contributor={contributor}
                isOwnerPromise={isOwnerPromise}
              />
            </Suspense>
            <ContributorShareDialog contributor={contributor} />
          </div>
        </div>

        {contributor.bio && (
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
            {contributor.bio}
          </p>
        )}
      </div>
    </section>
  )
}
