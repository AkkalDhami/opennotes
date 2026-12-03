"use client"
import { useOptimistic, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Bookmark01Icon } from "@hugeicons/core-free-icons"
import { AnimatedFillIcon, LikeButton } from "@/components/ui/like-button"
import { toggleSaveCollection } from "@/lib/collections/collection-actions"
import { Route } from "next"
import { cn } from "cn"
import { toast } from "react-hot-toast"

export function CollectionSaveButton({
  collectionId,
  initialSaved,
  compact = false,
}: {
  collectionId: string
  initialSaved: boolean
  compact?: boolean
}) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [saved, setSaved] = useOptimistic(
    initialSaved,
    (_, next: boolean) => next
  )

  function onClick() {
    const nextSaved = !saved
    start(async () => {
      setSaved(nextSaved)
      const res = await toggleSaveCollection(collectionId)
      if (!res.ok) {
        // Rollback on error
        setSaved(saved)
        if (res.reason === "unauthenticated") {
          router.push(
            `/signin?next=${encodeURIComponent(location.pathname)}` as Route
          )
        } else {
          toast.error(res.message || "Something went wrong.")
        }
        return
      }
      // Synchronize with server result
      setSaved(res.saved)
      router.refresh()
      toast.success(res.saved ? "Collection saved" : "Collection removed from saved")
    })
  }

  const label = saved ? "Saved" : "Save collection"

  return (
    <LikeButton
      type="button"
      onClick={onClick}
      disabled={pending}
      variant={"ghost"}
      size={compact ? "icon" : "default"}
      className={cn(
        "group/saved-collection",
        compact
          ? "hover:bg-transparent disabled:opacity-100 dark:hover:bg-transparent"
          : "gap-2",
        !compact && "mr-8 pr-8"
      )}
      aria-pressed={saved}
      aria-label={compact && saved ? "Remove from saved collections" : label}
      title={compact && saved ? "Remove from saved collections" : label}
    >
      <AnimatedFillIcon
        icon={Bookmark01Icon}
        active={saved}
        baseIconClassName="size-5"
        className={cn("transition-colors duration-200")}
      />
      {!compact && (
        <span
          className={cn(
            "ml-1 text-base font-medium group-hover/saved-collection:text-primary"
          )}
        >
          {label}
        </span>
      )}
    </LikeButton>
  )
}
