"use client"

import Link from "next/link"
import { motion, useReducedMotion } from "motion/react"

import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/shared/reveal"
import {
  GoldMedal,
  SilverMedal,
  BronzeMedal,
} from "@/components/shared/rank-medal"
import { cn } from "@/lib/utils"
import { Heading } from "@/components/ui/heading"
import { SubHeading } from "@/components/ui/sub-heading"
import { ArrowRight02Icon, BookOpen02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { NoiseTexture } from "@/components/ui/noise-texture"
import { Highlight } from "@/components/ui/highlight"

export function ContributorMedalShowcase({
  className,
  minimal = false,
  align = "start",
}: {
  className?: string
  minimal?: boolean
  align?: "center" | "start" | "end"
}) {
  const shouldReduceMotion = useReducedMotion()

  if (minimal) {
    return (
      <section
        className={cn(
          "relative flex flex-col gap-4 overflow-hidden rounded-xl py-4 text-foreground",
          align === "center" && "items-center justify-center p-10 sm:p-18",
          align === "end" && "items-end-safe justify-end",
          className
        )}
      >
        <Reveal
          className={cn(
            "relative flex max-w-xl flex-col gap-3",
            align === "center" && "items-center"
          )}
        >
          <Heading>
            Ready to{" "}
            <Highlight animate={false} color="var(--primary)" variant="outline">
              share
            </Highlight>{" "}
            what you know?
          </Heading>
          <SubHeading
            className={cn(
              "text-muted-foreground",
              align === "center" && "text-center"
            )}
          >
            Every note you share helps someone else learn faster. Publish your
            notes, climb the leaderboard, and earn your place among our top
            contributors.
          </SubHeading>
        </Reveal>

        <div
          className={cn(
            "flex flex-wrap items-center gap-4",
            align === "end" && "justify-start"
          )}
        >
          <Button
            nativeButton={false}
            variant="default"
            render={
              <Link href="/contribution">
                <div className="absolute right-[calc(100%-44px)] left-1 flex size-10 items-center justify-center rounded-lg bg-background text-foreground transition-all duration-500 group-hover:left-[calc(100%-44px)] group-hover:-rotate-90">
                  <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    size={24}
                    color="currentColor"
                    strokeWidth={2}
                    className="group-hover:rotate-45"
                  />
                </div>

                <span className="absolute left-14 font-medium whitespace-nowrap text-primary-foreground transition-all duration-500 group-hover:left-4">
                  Share Your Notes
                </span>
              </Link>
            }
            className="group relative h-12 w-48 overflow-hidden rounded-xl bg-primary p-1 ps-14 pe-4 text-sm font-medium text-foreground transition-all duration-500 group-hover:ps-0 group-hover:pe-14 hover:bg-primary"
          ></Button>
          <Button
            nativeButton={false}
            variant="outline"
            className="size-12 w-45 rounded-xl"
            render={
              <Link href="/notes" className="flex items-center gap-3">
                Explore Notes
                <HugeiconsIcon
                  icon={BookOpen02Icon}
                  size={24}
                  color="currentColor"
                  strokeWidth={2}
                />
              </Link>
            }
          ></Button>
        </div>
      </section>
    )
  }

  return (
    <section
      className={cn(
        "relative flex flex-col gap-12 overflow-hidden rounded-xl",
        align === "center" && "items-center p-10 text-center",
        align === "start" && "items-start text-left",
        align === "end" && "items-end text-right",
        className
      )}
    >
      <NoiseTexture noiseOpacity={0} />
      <Reveal
        className={cn(
          "flex w-full max-w-xl flex-col gap-3",
          align === "center" && "items-center",
          align === "start" && "items-start",
          align === "end" && "items-end"
        )}
      >
        <Heading>
          Become a{" "}
          <Highlight animate={false} color="var(--primary)" variant="outline">
            Contributor
          </Highlight>
        </Heading>
        <SubHeading
          className={cn(
            align === "center" && "text-center",
            align === "start" && "text-left",
            align === "end" && "text-right"
          )}
        >
          Every note you share helps someone else learn faster. Publish your
          notes, climb the leaderboard, and earn your place among our top
          contributors.
        </SubHeading>
      </Reveal>

      <Reveal
        className={cn(
          "flex w-full",
          align === "center" && "justify-center",
          align === "start" && "justify-start",
          align === "end" && "justify-end"
        )}
      >
        <motion.div
          whileHover={
            shouldReduceMotion
              ? undefined
              : { transition: { duration: 0.25, ease: "easeOut" } }
          }
        >
          <Link
            href="/contribution"
            aria-label="Go to the contribution page and start sharing notes"
            className={cn(
              "group flex flex-col gap-12 rounded-2xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
              align === "center" && "items-center",
              align === "start" && "items-start",
              align === "end" && "items-end"
            )}
          >
            <div
              className={cn(
                "flex items-end gap-10",
                align === "center" && "justify-center",
                align === "start" && "justify-start",
                align === "end" && "justify-end"
              )}
            >
              <SilverMedal delay={0.1} size={100} showLabel={false} />
              <div className="mb-6">
                <GoldMedal size={120} delay={0} showLabel={false} />
              </div>
              <BronzeMedal delay={0.2} size={100} showLabel={false} />
            </div>

            {/* <div className="flex flex-wrap items-start justify-center gap-6">
          {REMAINING_RANKS.map((rank, i) => (
            <RankMedal
              key={rank}
              rank={rank}
              showLabel={false}
              delay={0.3 + i * 0.06}
            />
          ))}
        </div> */}
          </Link>
        </motion.div>
      </Reveal>

      <Button
        nativeButton={false}
        variant="default"
        render={
          <Link href="/contribution">
            <div className="absolute right-[calc(100%-44px)] left-1 flex size-10 items-center justify-center rounded-full bg-accent text-foreground transition-all duration-500 group-hover:left-[calc(100%-44px)] group-hover:-rotate-45">
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                size={24}
                color="currentColor"
                strokeWidth={2}
              />
            </div>

            <span className="absolute left-14 whitespace-nowrap transition-all duration-500 group-hover:left-4">
              Share Your Notes
            </span>
          </Link>
        }
        className="group relative h-12 w-48 overflow-hidden rounded-full p-1 ps-14 pe-4 text-sm font-medium transition-all duration-500 group-hover:ps-0 group-hover:pe-14"
      ></Button>
    </section>
  )
}
