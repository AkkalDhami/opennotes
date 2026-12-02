"use client"

import Image from "next/image"
import { motion, useReducedMotion, type Variants } from "motion/react"
import { cn } from "@/lib/utils"
import { Section } from "@/components/ui/section"
import { Container } from "@/components/ui/container"
import { Heading } from "@/components/ui/heading"
import { Highlight } from "@/components/ui/highlight"

interface Feature {
  id: string
  title: string
  description: string
  image: string
  className: string
  /** Taller image area for the wide tiles */
  tall?: boolean
}

const FEATURES: Feature[] = [
  {
    id: "pdf-viewer",
    title: "Read in your browser",
    description:
      "Open any note without downloading it. Scroll, zoom, jump to a page, and switch to dark mode for late-night revision.",
    image: "/features/pdf-viewer.svg",
    className: "lg:col-span-3",
    tall: true,
  },
  {
    id: "search",
    title: "Find notes fast",
    description:
      "Search titles, subjects, topics, tags, and contributor names. Results update as you type.",
    image: "/features/search.svg",
    className: "lg:col-span-3",
    tall: true,
  },
  {
    id: "note-details",
    title: "Know what you’re opening",
    description:
      "Every note lists its subject, grade, page count, downloads, and who shared it.",
    image: "/features/note-details.svg",
    className: "lg:col-span-2",
  },
  {
    id: "saved-notes",
    title: "Save what you need",
    description:
      "Bookmark notes and keep them in one place for the subject, exam, or study session you’re working on.",
    image: "/features/saved-notes.svg",
    className: "lg:col-span-2",
  },
  {
    id: "collections",
    title: "Share collections",
    description:
      "Group notes into lists like “Physics finals prep” or “Calculus reference” and share them with classmates.",
    image: "/features/collections.svg",
    className: "lg:col-span-2",
  },
  {
    id: "dashboard",
    title: "See how your notes help",
    description:
      "Your dashboard tracks notes, downloads, and views across everything you’ve shared.",
    image: "/features/dashboard.svg",
    className: "lg:col-span-2",
  },
  {
    id: "qr-sharing",
    title: "Share with a QR code",
    description:
      "Put a code on the smartboard, projector, or printed handout. Students scan it and the note opens.",
    image: "/features/qr-sharing.svg",
    className: "lg:col-span-2",
  },
  {
    id: "profiles",
    title: "Build a public profile",
    description:
      "Show the notes you’ve shared, the subjects you know, and the badges you’ve earned.",
    image: "/features/profiles.svg",
    className: "lg:col-span-2",
  },
]

// The image fades into the card surface, so there is no edge, border, or overlay.
const FADE_MASK =
  "linear-gradient(to bottom, #000 0%, #000 50%, rgba(0,0,0,0.5) 75%, transparent 100%)"

export function FeaturesSection() {
  const shouldReduceMotion = useReducedMotion()

  const grid: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: shouldReduceMotion ? 0 : 0.07 } },
  }

  const tile: Variants = {
    hidden: shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.15 : 0.55,
        ease: [0.23, 1, 0.32, 1],
      },
    },
  }

  return (
    <Section id="features" className="relative isolate overflow-hidden">
      <Container>
        <div className="mb-12 max-w-2xl space-y-3 lg:mb-16">
          <Heading>
            Find it, read it,{" "}
            <Highlight animate={false} variant="outline">
              share it
            </Highlight>
          </Heading>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Everything you need to get from a search to a finished study
            session, and to share your own notes once you’re done.
          </p>
        </div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          variants={grid}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-5"
        >
          {FEATURES.map((feature) => (
            <motion.article
              key={feature.id}
              variants={tile}
              className={cn(
                "relative isolate overflow-hidden rounded-3xl bg-muted/60",
                feature.tall
                  ? "min-h-80 sm:col-span-2 sm:min-h-96 lg:min-h-112"
                  : "min-h-80 lg:min-h-96",
                feature.className
              )}
            >
              {/* Full-bleed image, faded at the bottom so the text stays readable */}
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10"
                style={{ WebkitMaskImage: FADE_MASK, maskImage: FADE_MASK }}
              >
                <Image
                  src={feature.image}
                  alt=""
                  fill
                  loading="lazy"
                  sizes={
                    feature.tall
                      ? "(min-width: 1024px) 50vw, 100vw"
                      : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  }
                  className="object-cover object-top"
                />
              </div>

              <div className="absolute inset-x-0 bottom-0 space-y-2 p-6 sm:p-7">
                <h3 className="text-2xl leading-snug font-medium text-foreground sm:text-3xl">
                  {feature.title}
                </h3>
                <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {feature.description}
                </p>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </Container>
    </Section>
  )
}
