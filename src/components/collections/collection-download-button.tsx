"use client"

import { useState, useTransition } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Download01Icon, Loading03Icon } from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function CollectionDownloadButton({
  collectionId,
  collectionName,
  compact = false,
  label = "Download Notes(.zip)",
  className,
}: {
  collectionId: string
  collectionName: string
  className?: string
  label?: string
  compact?: boolean
}) {
  const [isPending, startTransition] = useTransition()
  const [hasError, setHasError] = useState(false)

  function handleDownload() {
    setHasError(false)

    startTransition(async () => {
      try {
        const res = await fetch(`/api/collections/${collectionId}/download`)
        const type = res.headers.get("content-type") ?? ""
        // An HTML response is usually a login or error page, not a ZIP
        if (!res.ok || type.includes("text/html")) {
          throw new Error(`Download failed (${res.status})`)
        }

        const url = URL.createObjectURL(await res.blob())
        const link = document.createElement("a")
        link.href = url
        link.download = getFileName(res, `${collectionName}.zip`)
        document.body.appendChild(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      } catch (error) {
        console.error(error)
        setHasError(true)
      }
    })
  }

  const text = isPending
    ? compact
      ? ""
      : "Preparing ZIP..."
    : hasError
      ? compact
        ? "Retry"
        : "Failed. Try again"
      : compact
        ? "ZIP"
        : label

  return (
    <Button
      type="button"
      onClick={handleDownload}
      disabled={isPending}
      aria-busy={isPending}
      aria-label={
        isPending
          ? `Preparing ${collectionName} ZIP file`
          : `Download ${collectionName} as a ZIP file`
      }
      className={cn("relative z-10 gap-1.5", className, compact && "px-2")}
    >
      <HugeiconsIcon
        icon={isPending ? Loading03Icon : Download01Icon}
        size={16}
        color="currentColor"
        strokeWidth={2}
        aria-hidden="true"
        className={cn("size-4", isPending && "animate-spin")}
      />
      {text}
    </Button>
  )
}

function getFileName(res: Response, fallback: string) {
  const header = res.headers.get("content-disposition") ?? ""
  const encoded = header.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
  if (encoded) return decodeURIComponent(encoded)
  return header.match(/filename="?([^";]+)"?/i)?.[1] ?? fallback
}
