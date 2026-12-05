"use client"

import Image from "next/image"
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "motion/react"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Container } from "@/components/ui/container"
import { Heading } from "@/components/ui/heading"
import { Highlight } from "@/components/ui/highlight"
import { Section } from "@/components/ui/section"
import { FluidDockCarousel } from "@/components/ui/fluid-dock-carousel"
import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "../ui/button"

export type ProductShowcaseVariant = "bento" | "carousel"

export interface ProductBentoProps {
  variant?: ProductShowcaseVariant
  className?: string
}

type ShowcaseItem = {
  title: string
  label: string
  image: string
  className: string
  heightClassName: string
  imageClassName?: string
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    title: "One clear place to start",
    label: "Homepage",
    image: "/assets/homepage.png",
    className: "lg:col-span-8",
    heightClassName: "h-[320px] sm:h-[420px] lg:h-[520px]",
  },
  {
    title: "See your impact",
    label: "Dashboard",
    image: "/assets/dashboard.png",
    className: "lg:col-span-4",
    heightClassName: "h-[320px] sm:h-[420px] lg:h-[520px]",
  },
  {
    title: "Find what students are reading",
    label: "Trending",
    image: "/assets/trending-notes.png",
    className: "lg:col-span-5",
    heightClassName: "h-[300px] sm:h-[360px]",
  },
  {
    title: "Keep useful notes close",
    label: "Saved notes",
    image: "/assets/saved-notes.png",
    className: "lg:col-span-3",
    heightClassName: "h-[300px] sm:h-[360px]",
  },
  {
    title: "Comfortable after dark",
    label: "Dark mode",
    image: "/assets/saved-notes-dark.png",
    className: "lg:col-span-4",
    heightClassName: "h-[300px] sm:h-[360px]",
  },
  {
    title: "Manage every contribution",
    label: "My notes",
    image: "/assets/my-notes.png",
    className: "lg:col-span-6",
    heightClassName: "h-[300px] sm:h-[340px]",
  },
  {
    title: "Organize by subject",
    label: "Collections",
    image: "/assets/collections-light.png",
    className: "lg:col-span-3",
    heightClassName: "h-[300px] sm:h-[340px]",
  },
  {
    title: "A focused dark workspace",
    label: "Collections",
    image: "/assets/collections-grid-dark.png",
    className: "lg:col-span-3",
    heightClassName: "h-[300px] sm:h-[340px]",
  },
  {
    title: "Make a public identity",
    label: "Contributor profile",
    image: "/assets/contributor-profile.png",
    className: "lg:col-span-5",
    heightClassName: "h-[320px] sm:h-[380px]",
  },
  {
    title: "Understand your activity",
    label: "Analytics",
    image: "/assets/activity-dashboard.png",
    className: "lg:col-span-4",
    heightClassName: "h-[320px] sm:h-[380px]",
  },
  {
    title: "Make the app yours",
    label: "Appearance",
    image: "/assets/settings-appearance.png",
    className: "lg:col-span-3",
    heightClassName: "h-[320px] sm:h-[380px]",
  },
  {
    title: "The community at a glance",
    label: "Leaderboard",
    image: "/assets/leaderboard-top.png",
    className: "lg:col-span-7",
    heightClassName: "h-[280px] sm:h-[320px]",
  },
  {
    title: "Every rank tells a story",
    label: "Leaderboard",
    image: "/assets/leaderboard-bottom.png",
    className: "lg:col-span-5",
    heightClassName: "h-[280px] sm:h-[320px]",
  },
  {
    title: "Save community collections",
    label: "Saved collections",
    image: "/assets/saved-collections.png",
    className: "lg:col-span-6",
    heightClassName: "h-[280px] sm:h-[320px]",
  },
  {
    title: "Review account security",
    label: "Security",
    image: "/assets/settings-security.png",
    className: "lg:col-span-6",
    heightClassName: "h-[280px] sm:h-[320px]",
  },
]

export function ProductBento({
  variant = "bento",
  className,
}: ProductBentoProps) {
  const shouldReduceMotion = useReducedMotion()
  const [activeItem, setActiveItem] = useState<ShowcaseItem | null>(null)
  const [activeLayoutId, setActiveLayoutId] = useState<string | null>(null)

  useEffect(() => {
    if (!activeItem) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveItem(null)
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [activeItem])

  const grid: Variants = {
    hidden: {},
    show: {
      transition: { staggerChildren: shouldReduceMotion ? 0 : 0.055 },
    },
  }

  const item: Variants = {
    hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.15 : 0.5,
        ease: [0.23, 1, 0.32, 1],
      },
    },
  }

  return (
    <Section
      id="product-tour"
      className={cn("py-16 sm:py-20 lg:py-24", className)}
    >
      <Container>
        <div className="mb-10 max-w-2xl space-y-3 sm:mb-12">
          <Heading>
            One library.{" "}
            <Highlight animate={false} variant="outline">
              Many ways
            </Highlight>{" "}
            to learn.
          </Heading>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Browse, save, share, and follow your progress from one calm study
            workspace.
          </p>
        </div>

        {variant === "bento" ? (
          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.05 }}
            variants={grid}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:gap-5"
          >
            {SHOWCASE_ITEMS.map((showcase, index) => (
              <motion.article
                key={`${showcase.label}-${showcase.image}`}
                variants={item}
                layoutId={
                  shouldReduceMotion ? undefined : `bento-card-${index}`
                }
                role="button"
                tabIndex={0}
                aria-label={`Open ${showcase.label}: ${showcase.title}`}
                onClick={() => {
                  setActiveItem(showcase)
                  setActiveLayoutId(`bento-card-${index}`)
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault()
                    setActiveItem(showcase)
                    setActiveLayoutId(`bento-card-${index}`)
                  }
                }}
                className={cn(
                  "group relative isolate cursor-pointer overflow-hidden rounded-2xl border border-border/70 bg-muted/25 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background",
                  showcase.className,
                  showcase.heightClassName
                )}
              >
                <Image
                  src={showcase.image}
                  alt={`${showcase.label}: ${showcase.title}`}
                  fill
                  sizes="(min-width: 1024px) 66vw, (min-width: 640px) 50vw, 100vw"
                  className={cn(
                    "object-cover object-top transition-transform duration-500 group-hover:scale-[1.015]",
                    showcase.imageClassName
                  )}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-background/95 via-background/70 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <p className="mb-1 text-xs font-medium tracking-wide text-primary">
                    {showcase.label}
                  </p>
                  <h3 className="max-w-md text-lg leading-snug font-medium text-foreground sm:text-xl">
                    {showcase.title}
                  </h3>
                </div>
              </motion.article>
            ))}
          </motion.div>
        ) : (
          <div className="h-105 overflow-hidden rounded-2xl border border-border/70 sm:h-130 lg:h-155">
            <FluidDockCarousel
              items={SHOWCASE_ITEMS.map((item, index) => ({
                id: index,
                image: item.image,
                title: item.label,
                alt: `${item.label}: ${item.title}`,
              }))}
              orientation="horizontal"
              dockPosition="bottom"
              indicatorVariant="glow"
              showDock
              showControls
              showTitles={false}
              enableWheel
              enableTouch
              overlayOpacity={0.08}
              activeWidth={64}
              activeScale={1.08}
              dockGooey
              className="rounded-2xl"
            />
          </div>
        )}
      </Container>

      <AnimatePresence>
        {activeItem ? (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.1 : 0.22 }}
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/25 p-3 backdrop-blur-md sm:p-6"
            onClick={() => setActiveItem(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeItem.label}: ${activeItem.title}`}
          >
            <motion.article
              layoutId={
                shouldReduceMotion ? undefined : (activeLayoutId ?? undefined)
              }
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0.72 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0.1 : 0.35 }}
              onClick={(event) => event.stopPropagation()}
              className="relative flex h-full w-full overflow-hidden rounded-2xl bg-black/25"
            >
              <FluidDockCarousel
                activeIndex={SHOWCASE_ITEMS.indexOf(activeItem)}
                onActiveChange={(index) =>
                  setActiveItem(SHOWCASE_ITEMS[index] ?? null)
                }
                items={SHOWCASE_ITEMS.map((item, index) => ({
                  id: index,
                  image: item.image,
                  title: item.label,
                  alt: `${item.label}: ${item.title}`,
                }))}
                orientation="horizontal"
                dockPosition="bottom"
                indicatorVariant="glow"
                showDock
                showControls
                showTitles={false}
                enableWheel
                enableTouch
                overlayOpacity={0}
                activeWidth={64}
                activeScale={1.08}
                dockGooey
                imageFit="contain"
                imageClassName="p-2 pb-24 sm:p-6 sm:pb-28"
                className="h-full rounded-2xl bg-neutral-950 sm:rounded-3xl"
              />

              <Button
                size={"icon-lg"}
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  setActiveItem(null)
                }}
                className="absolute top-3 right-3 z-30 rounded-full backdrop-blur-sm sm:top-5 sm:right-5"
                aria-label="Close fullscreen carousel"
                autoFocus
              >
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  size={24}
                  color="currentColor"
                  strokeWidth={2}
                />
              </Button>
            </motion.article>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Section>
  )
}
