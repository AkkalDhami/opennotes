"use client"
import type { ReactNode } from "react"
import Link from "next/link"
import { Route } from "next"
import { VerifiedUserAvatar } from "@/components/shared/verified-user-avatar"
import { formatCompactNumber, formatNoteMeta } from "@/utils/format"
import { Tilt } from "@/components/ui/tilt"
import { NoiseTexture } from "@/components/ui/noise-texture"
import { CollectionDownloadButton } from "./collection-download-button"

export type CollectionCardData = {
  id: string
  name: string
  slug: string
  description: string | null
  noteCount: number
  hasDownloadableNotes?: boolean
  downloads: number
  views: number
  saves?: number
  creator?: {
    username: string
    name: string
    isVerified?: boolean | null
    avatarUrl?: string | null
  }
}

export type CollectionView = "grid" | "list"

interface CollectionCardProps {
  c: CollectionCardData
  href?: string
  view?: CollectionView
  action?: ReactNode
}

export function CollectionCard({
  c,
  href = `/collections/${c.slug}`,
  view = "grid",
  action,
}: CollectionCardProps) {
  const canDownload = c.hasDownloadableNotes ?? c.noteCount > 0

  if (view === "list") {
    return (
      <article className="group relative space-y-3 border-t py-4">
        <Link
          href={href as Route}
          aria-label={c.name}
          className="absolute inset-0 z-0 rounded-lg"
        />

        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <h3 className="line-clamp-1 flex items-center gap-2 text-lg leading-snug font-medium underline-offset-2 group-hover:text-primary group-hover:underline">
              {c.name}
            </h3>
            {c.description && (
              <p className="line-clamp-1 text-sm text-muted-foreground">
                {c.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {c.creator && (
            <div className="flex min-w-0 items-center gap-2">
              <VerifiedUserAvatar
                displayName={c.creator.username}
                emailVerified={true}
                avatarUrl={c.creator.avatarUrl}
              />
              <div className="flex min-w-0 flex-col">
                <Link
                  href={`/contributors/${c.creator.username}`}
                  className="relative z-10 truncate text-sm underline-offset-2 hover:text-primary hover:underline"
                >
                  <span className="block truncate text-base font-medium">
                    {c.creator.name}
                  </span>
                </Link>
                <span className="truncate text-muted-foreground">
                  @{c.creator.username}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <p className="text-sm text-muted-foreground lowercase">
              {formatNoteMeta([
                `${formatCompactNumber(c.noteCount)} Notes`,
                `${formatCompactNumber(c.downloads)} Downloads`,
                `${formatCompactNumber(c.views)} Views`,
                c.saves === undefined || c.saves <= 0
                  ? null
                  : `${formatCompactNumber(c.saves)} Saves`,
              ])}
            </p>
          </div>
        </div>

        {(action || canDownload) && (
          <div className="relative z-10 ml-auto flex shrink-0 items-center gap-1.5">
            {action}
            {canDownload && (
              <CollectionDownloadButton
                collectionId={c.id}
                collectionName={c.name}
                compact={false}
              />
            )}
          </div>
        )}
      </article>
    )
  }

  return (
    <Tilt isRevese className="h-full">
      <article className="group relative flex h-full flex-col gap-4 rounded-lg border bg-card p-5 transition-colors hover:bg-muted">
        <NoiseTexture noiseOpacity={0.2} />
        <Link
          href={href as Route}
          aria-label={c.name}
          className="absolute inset-0 z-0 rounded-lg"
        />
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <h3 className="line-clamp-2 text-lg leading-snug font-medium underline-offset-2 group-hover:text-primary group-hover:underline">
              {c.name}
            </h3>
            {c.description && (
              <p className="line-clamp-1 text-sm text-muted-foreground">
                {c.description}
              </p>
            )}
          </div>
          {(action || canDownload) && (
            <div className="relative z-10 -mt-2 -mr-2 flex shrink-0 items-center gap-1.5">
              {action}
            </div>
          )}
        </div>
        {c.creator && (
          <div className="flex items-center gap-2">
            <VerifiedUserAvatar
              displayName={c.creator.username}
              emailVerified={c.creator.isVerified ?? true}
              avatarUrl={c.creator.avatarUrl}
            />

            <div className="flex flex-col">
              <Link
                href={`/contributors/${c.creator.username}`}
                className="relative z-10 text-sm underline-offset-2 hover:text-primary hover:underline"
              >
                <h4 className="text-base font-medium">{c.creator.name}</h4>
              </Link>
              <span className="text-muted-foreground">
                @{c.creator.username}
              </span>
            </div>
          </div>
        )}
        <p className="mt-auto text-sm text-muted-foreground lowercase">
          {formatNoteMeta([
            `${formatCompactNumber(c.noteCount)} Notes`,
            `${formatCompactNumber(c.downloads)} Downloads`,
            `${formatCompactNumber(c.views)} Views`,
            c.saves === undefined
              ? null
              : `${formatCompactNumber(c.saves)} Saves`,
          ])}
        </p>

        <div className="flex items-center gap-2">
          {canDownload && (
            <CollectionDownloadButton
              collectionId={c.id}
              collectionName={c.name}
              // compact
              className="w-full"
            />
          )}
        </div>
      </article>
    </Tilt>
  )
}
