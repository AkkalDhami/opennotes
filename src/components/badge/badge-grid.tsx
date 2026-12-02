"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import {
  Award01Icon,
  CheckmarkCircle02Icon,
  Locker01Icon,
} from "@hugeicons/core-free-icons"
import { motion, useReducedMotion } from "motion/react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import {
  BADGE_DEFINITIONS,
  type BadgeDefinition,
} from "@/lib/contributors/badge-definitions"
import {
  getBadgeIcon,
  getTierPresentation,
} from "@/lib/contributors/tier-presentation"

interface BadgeGridProps {
  earnedSlugs: string[]
  /** Cap how many cards show inline before "View all" is needed. */
  previewCount?: number
  /** Render the complete catalog inline instead of behind a sheet. */
  showAll?: boolean
}

function BadgeSpotlight({
  badge,
  earned,
}: {
  badge: BadgeDefinition
  earned: boolean
}) {
  const {
    icon: tierIcon,
    accent,
    soft,
    gradient,
  } = getTierPresentation(badge.tier)

  return (
    <article
      className={cn(
        "relative isolate overflow-hidden rounded-2xl border bg-card",
        earned
          ? "border-border/70 shadow-sm"
          : "border-dashed border-border/70 bg-muted/20"
      )}
      title={`${badge.name}: ${earned ? "earned" : "locked"}. ${badge.description}`}
      aria-label={`${badge.name}: ${earned ? "earned" : "locked"}. ${badge.description}`}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 bg-linear-to-br opacity-[0.1] dark:opacity-[0.14]",
          earned ? gradient : "from-stone-400 to-stone-300"
        )}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -bottom-24 size-64 rounded-full border bg-background/40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -bottom-14 size-44 rounded-full border bg-background/30"
      />

      <div className="relative grid gap-5 p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:p-6">
        <div className="relative mx-auto sm:mx-0">
          <div
            className={cn(
              "flex size-28 items-center justify-center rounded-full border-4 border-card shadow-lg sm:size-32",
              earned ? gradient : "border-border bg-muted"
            )}
          >
            <div
              className={cn(
                "flex size-20 items-center justify-center rounded-full border bg-card/95 shadow-sm sm:size-24",
                earned
                  ? cn("border-border/60", accent)
                  : "border-border text-muted-foreground opacity-60"
              )}
            >
              <HugeiconsIcon
                icon={getBadgeIcon(badge.slug, badge.tier)}
                size={40}
                color="currentColor"
                strokeWidth={1.7}
              />
            </div>
          </div>
          <span
            className={cn(
              "absolute -right-1 -bottom-1 flex size-9 items-center justify-center rounded-full border-4 border-card shadow-sm",
              earned ? gradient : "bg-muted text-muted-foreground"
            )}
          >
            <HugeiconsIcon
              icon={earned ? tierIcon : Locker01Icon}
              size={16}
              color="currentColor"
              strokeWidth={2}
            />
          </span>
        </div>

        <div className="min-w-0 space-y-2 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-border/60 px-2.5 py-1 text-[10px] font-semibold tracking-wider uppercase",
                earned ? cn(accent, soft) : "bg-muted text-muted-foreground"
              )}
            >
              <HugeiconsIcon
                icon={earned ? CheckmarkCircle02Icon : Locker01Icon}
                size={12}
                color="currentColor"
                strokeWidth={2}
              />
              {earned ? "Featured achievement" : "Next milestone"}
            </span>
            <span className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              Tier {badge.tier}
            </span>
          </div>
          <h3 className="text-xl font-medium tracking-tight sm:text-2xl">
            {badge.name}
          </h3>
          <p className="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground sm:mx-0">
            {badge.description}
          </p>
          <div className="flex items-center justify-center gap-2 text-xs font-medium sm:justify-start">
            <span className={earned ? accent : "text-muted-foreground"}>
              {earned
                ? "Unlocked and added to your collection"
                : "Keep contributing to unlock this badge"}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}

function BadgeCard({
  badge,
  earned,
}: {
  badge: BadgeDefinition
  earned: boolean
}) {
  const {
    icon: tierIcon,
    accent,
    soft,
    gradient,
  } = getTierPresentation(badge.tier)

  return (
    <article
      className={cn(
        "group relative flex h-full min-h-64 flex-col overflow-hidden rounded-xl border transition-colors",
        earned
          ? "border-border/70 bg-card shadow-sm"
          : "border-dashed border-border/70 bg-muted/20 hover:bg-muted/35"
      )}
      title={`${badge.name}: ${earned ? "earned" : "locked"}. ${badge.description}`}
      aria-label={`${badge.name}: ${earned ? "earned" : "locked"}. ${badge.description}`}
    >
      <div
        className={cn(
          "relative h-28 shrink-0 overflow-hidden border-b",
          earned ? "border-border/60" : "border-dashed border-border/70"
        )}
      >
        {earned && (
          <div
            aria-hidden="true"
            className={cn(
              "absolute inset-0 bg-linear-to-br opacity-20",
              gradient
            )}
          />
        )}
        <span
          className={cn(
            "absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border border-border/60 px-2 py-1 font-mono text-[10px] font-medium tracking-wider uppercase",
            earned ? cn(accent, soft) : "bg-muted/70 text-muted-foreground"
          )}
        >
          <HugeiconsIcon
            icon={earned ? CheckmarkCircle02Icon : Locker01Icon}
            size={12}
            color="currentColor"
            strokeWidth={2}
          />
          {earned ? "Earned" : "Locked"}
        </span>

        <div className="relative flex h-full items-center justify-center pt-5">
          <div
            className={cn(
              "relative flex size-16 items-center justify-center rounded-full border-4 border-card shadow-md",
              earned ? gradient : "border-border bg-muted"
            )}
          >
            <div
              className={cn(
                "flex size-11 items-center justify-center rounded-full bg-card shadow-sm",
                earned
                  ? cn("border border-border/60", accent)
                  : "border border-border text-muted-foreground opacity-60"
              )}
            >
              <HugeiconsIcon
                icon={getBadgeIcon(badge.slug, badge.tier)}
                size={24}
                color="currentColor"
                strokeWidth={1.8}
              />
            </div>
            {!earned && (
              <span className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full border-2 border-card bg-muted text-muted-foreground shadow-sm">
                <HugeiconsIcon
                  icon={Locker01Icon}
                  size={12}
                  color="currentColor"
                  strokeWidth={2}
                />
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-sm leading-snug font-semibold">{badge.name}</h3>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {badge.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider uppercase",
              earned ? accent : "text-muted-foreground"
            )}
          >
            <HugeiconsIcon
              icon={tierIcon}
              size={12}
              color="currentColor"
              strokeWidth={2}
            />
            Tier {badge.tier}
          </span>
          <div aria-hidden="true" className="flex gap-1">
            {Array.from({ length: 5 }, (_, index) => (
              <span
                key={index}
                className={cn(
                  "h-1.5 w-2 rounded-full",
                  index < badge.tier
                    ? earned
                      ? "bg-current"
                      : "bg-muted-foreground/40"
                    : "bg-muted",
                  earned && accent
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}

export function BadgeGrid({
  earnedSlugs,
  previewCount = 6,
  showAll = false,
}: BadgeGridProps) {
  const shouldReduceMotion = useReducedMotion()
  const earned = new Set(
    BADGE_DEFINITIONS.filter((badge) => earnedSlugs.includes(badge.slug)).map(
      (badge) => badge.slug
    )
  )
  const catalog = [...BADGE_DEFINITIONS].sort(
    (a, b) =>
      Number(earned.has(b.slug)) - Number(earned.has(a.slug)) || b.tier - a.tier
  )
  const featuredBadge = showAll
    ? (catalog.find((badge) => earned.has(badge.slug)) ?? BADGE_DEFINITIONS[0])
    : null
  const visibleBadges = featuredBadge
    ? catalog.filter((badge) => badge.slug !== featuredBadge.slug)
    : catalog.slice(0, previewCount)

  return (
    <div className="space-y-5">
      {featuredBadge && (
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <BadgeSpotlight
            badge={featuredBadge}
            earned={earned.has(featuredBadge.slug)}
          />
        </motion.div>
      )}

      <motion.div
        initial={shouldReduceMotion ? false : "hidden"}
        whileInView={shouldReduceMotion ? undefined : "show"}
        viewport={{ once: true, amount: 0.12 }}
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.04 } },
        }}
        className={cn(
          "grid grid-cols-1 gap-3 sm:grid-cols-2",
          showAll && "lg:grid-cols-3"
        )}
      >
        {visibleBadges.map((badge, index) => (
          <motion.div
            key={badge.slug}
            className="h-full"
            variants={{
              hidden: { opacity: 0, y: 8 },
              show: {
                opacity: 1,
                y: 0,
                transition: {
                  duration: 0.35,
                  ease: [0.22, 1, 0.36, 1],
                  delay: (index % 3) * 0.04,
                },
              },
            }}
          >
            <BadgeCard badge={badge} earned={earned.has(badge.slug)} />
          </motion.div>
        ))}
      </motion.div>

      {!showAll && (
        <Sheet>
          <SheetTrigger
            render={
              <Button variant="outline" size="sm" className="w-full gap-2">
                <HugeiconsIcon
                  icon={Award01Icon}
                  size={16}
                  color="currentColor"
                  strokeWidth={2}
                  className="size-4"
                />
                View all badges ({earned.size}/{BADGE_DEFINITIONS.length})
              </Button>
            }
          />
          <SheetContent side="right" className="w-full sm:max-w-md">
            <SheetHeader>
              <SheetTitle className="font-mono text-sm tracking-widest uppercase">
                Badge catalog
              </SheetTitle>
            </SheetHeader>
            <div className="mt-5 grid gap-3 overflow-y-auto px-4 pb-6">
              {catalog.map((badge) => (
                <BadgeCard
                  key={badge.slug}
                  badge={badge}
                  earned={earned.has(badge.slug)}
                />
              ))}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}
