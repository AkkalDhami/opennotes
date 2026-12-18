"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import { Download01Icon } from "@hugeicons/core-free-icons"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function CollectionDownloadButton({
  collectionId,
  collectionName,
  compact = false,
}: {
  collectionId: string
  collectionName: string
  compact?: boolean
}) {
  return (
    <a
      href={`/api/collections/${collectionId}/download`}
      download
      aria-label={`Download ${collectionName} as a ZIP file`}
      className={cn(
        buttonVariants({ variant: "default" }),
        "relative z-10 gap-1.5",
        compact && "px-2"
      )}
    >
      <HugeiconsIcon
        icon={Download01Icon}
        size={16}
        color="currentColor"
        strokeWidth={2}
        aria-hidden="true"
        className="size-4"
      />
      {compact ? "ZIP" : "Download ZIP"}
    </a>
  )
}
