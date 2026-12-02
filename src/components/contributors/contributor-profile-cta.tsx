import Link from "next/link"
import type { Route } from "next"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { HugeiconsIcon } from "@hugeicons/react"
import { Upload01Icon } from "@hugeicons/core-free-icons"
import { Highlight } from "@/components/ui/highlight"
import { Heading } from "@/components/ui/heading"
import { SubHeading } from "@/components/ui/sub-heading"

interface ContributorProfileCtaProps {
  href?: Route
  className?: string
}

export function ContributorProfileCta({
  href = "/contribution" as Route,
  className,
}: ContributorProfileCtaProps) {
  return (
    <section
      aria-labelledby="contributor-cta-heading"
      className={cn("flex flex-col items-start gap-4", className)}
    >
      <div className="flex max-w-xl flex-col gap-2">
        <Heading>
          Inspired to{" "}
          <Highlight variant="outline" animate={false}>
            share
          </Highlight>{" "}
          your knowledge?
        </Heading>
        <SubHeading>
          Join OpenNotes and help students discover useful notes and learning
          resources.
        </SubHeading>
      </div>

      <Link
        href={href}
        className={cn(buttonVariants({ size: "lg" }), "mt-1 gap-3 font-medium")}
      >
        Share Your Notes
        <HugeiconsIcon
          icon={Upload01Icon}
          size={16}
          color="currentColor"
          strokeWidth={2}
          className="size-4"
        />
      </Link>
    </section>
  )
}
