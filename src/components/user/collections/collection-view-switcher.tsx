"use client"

import {
  FolderTreeIcon,
  GridViewIcon,
  ListViewIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Route } from "next"

export type CollectionView = "grid" | "list"
export type CollectionViewOption = CollectionView | "tree"

const VIEW_OPTIONS = {
  grid: { label: "Grid", icon: GridViewIcon },
  list: { label: "List", icon: ListViewIcon },
  tree: { label: "Tree", icon: FolderTreeIcon },
} satisfies Record<
  CollectionViewOption,
  { label: string; icon: typeof GridViewIcon }
>

const DEFAULT_VIEWS = [
  "grid",
  "tree",
  "list",
] as const satisfies readonly CollectionViewOption[]

interface CollectionViewSwitcherProps {
  value: CollectionViewOption
  views?: readonly CollectionViewOption[]
  className?: string
  label?: string
}

export function CollectionViewSwitcher({
  value,
  views = DEFAULT_VIEWS,
  className,
  label = "Collection view",
}: CollectionViewSwitcherProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function changeView(nextView: CollectionViewOption) {
    const params = new URLSearchParams(searchParams.toString())

    params.set("view", nextView)

    router.push(`${pathname}?${params.toString()}` as Route, {
      scroll: false,
    })
  }

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "inline-flex items-center rounded-lg border bg-muted/40 p-1",
        className
      )}
    >
      {views.map((view) => {
        const option = VIEW_OPTIONS[view]

        return (
          <Button
            key={view}
            type="button"
            variant={value === view ? "secondary" : "ghost"}
            size="sm"
            aria-label={`${option.label} view`}
            aria-pressed={value === view}
            onClick={() => changeView(view)}
            className="h-8 gap-1.5 px-2"
          >
            <HugeiconsIcon
              icon={option.icon}
              size={16}
              color="currentColor"
              strokeWidth={2}
            />
            <span>{option.label}</span>
          </Button>
        )
      })}
    </div>
  )
}
