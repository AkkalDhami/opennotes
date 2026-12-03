"use client"

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react"
import { Suspense, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { BookOpen02Icon, Upload01Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import { HeroSearch } from "@/components/search/hero-search"
import { Section } from "@/components/ui/section"
import { buttonVariants } from "@/components/ui/button"
import Link from "next/link"
import { Route } from "next"
import { Highlight } from "@/components/ui/highlight"
import { Eclipse } from "@/components/ui/eclipse"

interface HeroSectionProps {
  className?: string
  variant?: "default" | "eclipse" | "horizon"
}

const EASE = [0.16, 1, 0.3, 1] as const

type HeroWord = {
  text: string
  fly?: boolean
  lens?: boolean
  highlight?: boolean
  suffix?: string
}

const heroLines: HeroWord[][] = [
  [
    { text: "Share", fly: true },
    { text: "what" },
    { text: "you" },
    { text: "know." },
  ],
  [
    { text: "Find", lens: true },
    { text: "what" },
    { text: "you" },
    { text: "need", highlight: true, suffix: "." },
  ],
]

export function HeroSection({
  className,
  variant = "default",
}: HeroSectionProps) {
  const reduce = useReducedMotion()

  const container: Variants = {
    hidden: {},
    show: {
      transition: { staggerChildren: reduce ? 0 : 0.1 },
    },
  }

  const item: Variants = {
    hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 8 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0.15 : 0.45, ease: EASE },
    },
  }

  const heading: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.045 } },
  }

  const word: Variants = {
    hidden: reduce
      ? { opacity: 0 }
      : { opacity: 0, y: "0.25em", filter: "blur(6px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { duration: reduce ? 0.15 : 0.5, ease: EASE },
    },
  }

  if (variant === "eclipse") {
    return (
      <Eclipse canvasClassName="mt-[11rem]">
        <Section
          id="hero"
          className={cn(
            "relative isolate mb-22 overflow-hidden px-4",
            className
          )}
        >
          <motion.div
            initial="hidden"
            animate="show"
            variants={container}
            className="relative mx-auto flex max-w-4xl flex-col items-center space-y-6 text-center"
          >
            <motion.h1
              id="hero-title"
              variants={heading}
              className="font-heading text-[clamp(1.75rem,7vw,4.5rem)] leading-[1.15] font-normal tracking-tight"
            >
              {heroLines.map((line, lineIdx) => (
                <span
                  key={lineIdx}
                  className="flex flex-nowrap items-baseline justify-center gap-x-[0.25em] whitespace-nowrap"
                >
                  {line.map((w, idx) => (
                    <motion.span
                      key={idx}
                      variants={word}
                      className="inline-block"
                    >
                      {w.highlight ? (
                        <>
                          <Highlight variant="solid">{w.text}</Highlight>
                          {w.suffix}
                        </>
                      ) : (
                        w.text
                      )}
                    </motion.span>
                  ))}
                </span>
              ))}
            </motion.h1>

            <motion.p
              variants={item}
              className="mx-auto max-w-150 text-base leading-relaxed text-muted-foreground sm:max-w-170 sm:text-lg"
            >
              Free notes and study materials from students and educators. Browse
              by subject, or publish your own and build your contributor
              profile.
            </motion.p>

            <motion.div variants={item} className="w-full max-w-2xl">
              <Suspense fallback={<div className="h-14" />}>
                <HeroSearch placeholder="Search notes, subjects, or contributors" />
              </Suspense>
            </motion.div>

            <motion.div
              variants={item}
              className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4"
            >
              <Link
                href={"/notes" as Route}
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "group rounded-lg px-4 py-5.5 text-base font-normal"
                )}
              >
                <HugeiconsIcon
                  icon={BookOpen02Icon}
                  size={18}
                  aria-hidden="true"
                />
                Browse Notes
              </Link>

              <Link
                href="/contribution"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "group rounded-lg px-4 py-5.5 text-base font-normal"
                )}
              >
                <HugeiconsIcon
                  icon={Upload01Icon}
                  size={18}
                  aria-hidden="true"
                />
                Share Your Notes
              </Link>
            </motion.div>

            <motion.p variants={item} className="text-sm text-muted-foreground">
              Free to browse. No sign-up. No paywalls.
            </motion.p>
          </motion.div>
        </Section>
      </Eclipse>
    )
  }

  return (
    <Section
      id="hero"
      className={cn(
        "relative isolate mb-12 overflow-hidden px-4 py-16 sm:py-18 lg:py-22",
        className
      )}
    >
      <motion.div
        initial="hidden"
        animate="show"
        variants={container}
        className="relative mx-auto flex max-w-4xl flex-col items-center space-y-6 text-center"
      >
        <motion.h1
          id="hero-title"
          variants={heading}
          className="font-heading text-[clamp(1.75rem,7vw,4.5rem)] leading-[1.15] font-normal tracking-tight"
        >
          {heroLines.map((line, lineIdx) => (
            <span
              key={lineIdx}
              className="flex flex-nowrap items-baseline justify-center gap-x-[0.25em] whitespace-nowrap"
            >
              {line.map((w, idx) => (
                <motion.span key={idx} variants={word} className="inline-block">
                  {w.highlight ? (
                    <>
                      <Highlight variant="solid">{w.text}</Highlight>
                      {w.suffix}
                    </>
                  ) : w.fly ? (
                    <FlyingWord>{w.text}</FlyingWord>
                  ) : (
                    w.text
                  )}
                </motion.span>
              ))}
            </span>
          ))}
        </motion.h1>

        <motion.p
          variants={item}
          className="mx-auto max-w-150 text-base leading-relaxed text-muted-foreground sm:max-w-170 sm:text-lg"
        >
          Free notes and study materials from students and educators. Browse by
          subject, or publish your own and build your contributor profile.
        </motion.p>

        <motion.div variants={item} className="w-full max-w-2xl">
          <Suspense fallback={<div className="h-14" />}>
            <HeroSearch placeholder="Search notes, subjects, or contributors" />
          </Suspense>
        </motion.div>

        <motion.div
          variants={item}
          className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4"
        >
          <Link
            href={"/notes" as Route}
            className={cn(
              buttonVariants({ variant: "default" }),
              "group rounded-lg px-4 py-5.5 text-base font-normal"
            )}
          >
            <HugeiconsIcon icon={BookOpen02Icon} size={18} aria-hidden="true" />
            Browse Notes
          </Link>

          <Link
            href="/contribution"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "group rounded-lg px-4 py-5.5 text-base font-normal"
            )}
          >
            <HugeiconsIcon icon={Upload01Icon} size={18} aria-hidden="true" />
            Share Your Notes
          </Link>
        </motion.div>

        <motion.p variants={item} className="text-sm text-muted-foreground">
          Free to browse. No sign-up. No paywalls.
        </motion.p>
      </motion.div>
    </Section>
  )
}

// Flight path: start at "Share", end near the logo (px, relative to the word)
const TARGET_X = -340 // negative = left
const TARGET_Y = -170 // negative = up
const SWAY = 28 // how far the curve bends sideways (px)
const WAVES = 1.5 // number of S-bends along the way
const STEPS = 48 // more steps = smoother curve

function pathPoint(t: number) {
  const len = Math.hypot(TARGET_X, TARGET_Y)
  // unit vector perpendicular to the straight line to the target
  const nx = -TARGET_Y / len
  const ny = TARGET_X / len
  // sway is 0 at the start and end, so the plane leaves and arrives on the line
  const sway = Math.sin(Math.PI * 2 * WAVES * t) * Math.sin(Math.PI * t) * SWAY
  return {
    x: TARGET_X * t + nx * sway,
    y: TARGET_Y * t + ny * sway,
  }
}

const FLIGHT = Array.from({ length: STEPS + 1 }, (_, i) => {
  const t = i / STEPS
  const p = pathPoint(t)
  const next = pathPoint(Math.min(t + 0.01, 1))
  const prev = pathPoint(Math.max(t - 0.01, 0))
  // rotate the nose along the direction of travel
  let angle = (Math.atan2(next.y - prev.y, next.x - prev.x) * 180) / Math.PI
  if (angle > 0) angle -= 360 // keep angles continuous, no spin at ±180°
  const opacity = i === 0 ? 0 : i > STEPS - 5 ? (STEPS - i) / 5 : 1
  return { x: p.x, y: p.y, rotate: angle, opacity }
})

const WOBBLE = FLIGHT.map((_, i) => Math.sin((i / STEPS) * Math.PI * 3) * 14)

function NotePage({ delay = 0 }: { delay?: number }) {
  return (
    <motion.span
      className="absolute top-0 left-1/2 block h-6 w-4.5 -translate-x-1/2 -translate-y-1/2"
      initial={{ opacity: 0 }}
      animate={{
        x: FLIGHT.map((f) => f.x),
        y: FLIGHT.map((f) => f.y),
        rotate: WOBBLE,
        opacity: FLIGHT.map((f) => f.opacity),
        scale: FLIGHT.map(
          (_, i) => 0.7 + 0.3 * Math.sin((i / STEPS) * Math.PI)
        ),
      }}
      transition={{
        duration: 2.8,
        delay,
        ease: "linear",
        repeat: Infinity,
        repeatDelay: 0.2,
      }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
    >
      {/* page with folded corner */}
      <span
        className="relative block size-full bg-primary"
        style={{
          clipPath: "polygon(0 0, 68% 0, 100% 24%, 100% 100%, 0 100%)",
        }}
      >
        <span
          className="absolute inset-0 bg-black/25"
          style={{ clipPath: "polygon(68% 0, 68% 24%, 100% 24%)" }}
        />
        {/* text lines */}
        <span className="absolute top-[38%] left-[18%] h-px w-[64%] bg-primary-foreground/80" />
        <span className="absolute top-[56%] left-[18%] h-px w-[64%] bg-primary-foreground/80" />
        <span className="absolute top-[74%] left-[18%] h-px w-[40%] bg-primary-foreground/80" />
      </span>
    </motion.span>
  )
}

function PaperPlane() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10"
    >
      <NotePage delay={0} />
      <NotePage delay={0.35} />
      <NotePage delay={0.7} />
    </span>
  )
}

function FlyingWord({ children }: { children: React.ReactNode }) {
  const [hovered, setHovered] = useState(false)
  const reduce = useReducedMotion()

  return (
    <span
      className="relative inline-block"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {children}
      <AnimatePresence>{hovered && !reduce && <PaperPlane />}</AnimatePresence>
    </span>
  )
}
