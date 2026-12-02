import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Route } from "next"

interface ContributorEmptyStateProps {
  message: string
  description?: string
  ctaLabel?: string
  ctaHref?: string
}

export function ContributorEmptyState({
  message,
  description,
  ctaLabel,
  ctaHref,
}: ContributorEmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border/60 px-6 py-10 text-center">
      <p className="text-sm font-medium">{message}</p>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {ctaLabel && ctaHref && (
        <Button
          render={<Link href={ctaHref as Route}>{ctaLabel}</Link>}
          size="sm"
          className="mt-2"
        ></Button>
      )}
    </div>
  )
}
