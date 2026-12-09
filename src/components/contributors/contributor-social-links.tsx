import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import type { SocialLink, SocialPlatform } from "@/types/contributor"
import Link from "next/link"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Route } from "next"
import { getSocialPlatformIcons } from "@/components/shared/icons"
import { Heading } from "@/components/ui/heading"
interface ContributorSocialLinksProps {
  links: SocialLink[]
  minimal?: boolean
  contributorName: string
}

const PLATFORM_LABEL: Record<SocialPlatform, string> = {
  WEBSITE: "Portfolio",
  GITHUB: "GitHub",
  LINKEDIN: "LinkedIn",
  X: "X(Twitter)",
  FACEBOOK: "Facebook",
  INSTAGRAM: "Instagram",
  YOUTUBE: "YouTube",
}

function getSocialHandle(link: SocialLink) {
  try {
    const url = new URL(link.url)

    if (link.platform === "WEBSITE") {
      return url.hostname.replace(/^www\./, "")
    }

    const segment = url.pathname.split("/").filter(Boolean).at(-1)
    if (!segment) return url.hostname.replace(/^www\./, "")

    const handle = decodeURIComponent(segment)
    return handle.startsWith("@") ? handle : `@${handle}`
  } catch {
    return link.url
  }
}

export function ContributorSocialLinks({
  links,
  minimal = false,
  contributorName,
}: ContributorSocialLinksProps) {
  if (links.length === 0) return null

  if (minimal) {
    return (
      <section
        aria-labelledby="contributor-social-links-heading"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <Heading>
          <span className="text-muted-foreground">Connect With</span>{" "}
          {contributorName}:
        </Heading>
        <ul className="flex flex-wrap items-center gap-3">
          {links.map((link) => {
            const Icon = getSocialPlatformIcons(link.platform)

            if (!Icon) return null

            return (
              <li
                key={link.platform}
                className="flex items-center justify-center"
              >
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Link
                        href={link.url as Route}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        aria-label={PLATFORM_LABEL[link.platform]}
                        className="inline-flex size-9 items-center justify-center rounded-lg border bg-muted ring ring-border/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
                      >
                        <Icon className="block size-6 shrink-0" />
                      </Link>
                    }
                  />

                  <TooltipContent sideOffset={5}>
                    <p>{PLATFORM_LABEL[link.platform]}</p>
                  </TooltipContent>
                </Tooltip>
              </li>
            )
          })}
        </ul>
      </section>
    )
  }

  return (
    <section aria-labelledby="contributor-social-links-heading">
      <ul className="divide-y divide-border">
        {links.map((link, index) => {
          const handle = getSocialHandle(link)

          return (
            <li key={link.platform}>
              <Link
                href={link.url as Route}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="group grid min-h-18 grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-3 hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset sm:grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,auto)_auto] sm:gap-x-5 sm:py-4"
              >
                <span className="row-span-2 self-center font-mono text-muted-foreground tabular-nums sm:row-span-1">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h4 className="text-[18px] font-medium sm:text-xl md:text-2xl">
                  {PLATFORM_LABEL[link.platform]}
                </h4>
                <span
                  className="col-start-2 row-start-2 truncate text-xs text-muted-foreground sm:col-start-3 sm:row-start-1 sm:text-right sm:text-sm"
                  title={handle}
                >
                  {handle}
                </span>
                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  size={18}
                  color="currentColor"
                  strokeWidth={1.8}
                  className="col-start-3 row-span-2 justify-self-end text-muted-foreground group-hover:text-primary sm:col-start-4 sm:row-span-1"
                  aria-hidden="true"
                />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
