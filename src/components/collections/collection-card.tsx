"use client"
import type { ReactNode } from "react"
import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"
import { Route } from "next"
import { VerifiedUserAvatar } from "@/components/shared/verified-user-avatar"
import { formatCompactNumber, formatNoteMeta } from "@/utils/format"
import { Tilt } from "@/components/ui/tilt"
import { NoiseTexture } from "@/components/ui/noise-texture"

export type CollectionCardData = {
  id: string
  name: string
  slug: string
  description: string | null
  noteCount: number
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
  index?: number
  href?: string
  view?: CollectionView
  reveal?: boolean
  action?: ReactNode
}

export function CollectionCard({
  c,
  index = 0,
  href = `/collections/${c.slug}`,
  view = "grid",
  reveal = true,
  action,
}: CollectionCardProps) {
  const shouldReduceMotion = useReducedMotion()

  if (view === "list") {
    return (
      <motion.article
        initial={reveal && !shouldReduceMotion ? { opacity: 0, y: 6 } : false}
        whileInView={
          reveal && !shouldReduceMotion ? { opacity: 1, y: 0 } : undefined
        }
        viewport={{ once: true, margin: "-80px" }}
        transition={{
          duration: 0.35,
          ease: "easeOut",
          delay: Math.min(index, 8) * 0.04,
        }}
        whileHover={
          shouldReduceMotion
            ? undefined
            : { transition: { duration: 0.2, ease: "easeOut" } }
        }
        className="group relative space-y-3 border-t py-4"
      >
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
          {action && (
            <div className="relative z-10 ml-auto shrink-0">{action}</div>
          )}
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
      </motion.article>
    )
  }

  return (
    <Tilt isRevese className="h-full">
      <motion.article
        initial={reveal && !shouldReduceMotion ? { opacity: 0, y: 6 } : false}
        animate={reveal ? { opacity: 1, y: 0 } : undefined}
        transition={{
          duration: 0.18,
          ease: "easeOut",
          delay: Math.min(index, 8) * 0.02,
        }}
        whileHover={
          shouldReduceMotion
            ? undefined
            : { transition: { duration: 0.2, ease: "easeOut" } }
        }
        className="group relative flex h-full flex-col gap-4 rounded-lg border bg-card p-5 transition-colors hover:bg-muted"
      >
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
          {action && (
            <div className="relative z-10 -mt-2 -mr-2 shrink-0">{action}</div>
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
      </motion.article>
    </Tilt>
  )
}
