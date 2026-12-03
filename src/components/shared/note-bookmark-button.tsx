"use client"

import { addBookmark, removeBookmark } from "@/lib/user/bookmarks"
import { cn } from "@/lib/utils"
import { LikeButton } from "@/components/ui/like-button"
import { useState, useTransition } from "react"
import { toast } from "react-hot-toast"

interface BookmarkButtonProps {
  noteId: string
  initialBookmarked: boolean
  className?: string
  children?: React.ReactNode
  iconClassName?: string
}

export function NoteBookmarkButton({
  noteId,
  initialBookmarked,
  className,
  iconClassName = "size-5",
  children,
}: BookmarkButtonProps) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked)
  const [isPending, startTransition] = useTransition()

  function handleBookmark() {
    const previousState = bookmarked
    const nextState = !previousState

    // Optimistic UI
    setBookmarked(nextState)

    startTransition(async () => {
      const result = nextState
        ? await addBookmark(noteId)
        : await removeBookmark(noteId)

      if (!result.success) {
        // Roll back if server action failed
        setBookmarked(previousState)

        toast.error(result.message || "Something went wrong.")
        return
      }

      // Keep UI synchronized with server
      setBookmarked(result.bookmarked ?? false)

      // Success toast
      toast.success(nextState ? "Note saved" : "Note removed from saved")
    })
  }

  return (
    <>
      <LikeButton
        liked={bookmarked}
        variant={"ghost"}
        iconClassName={iconClassName}
        size={"icon"}
        disabled={isPending}
        aria-label={bookmarked ? "Remove from bookmarks" : "Save for later"}
        aria-pressed={bookmarked}
        onClick={handleBookmark}
        className={cn(
          "group/bookmark hover:bg-transparent disabled:opacity-100 dark:hover:bg-transparent",
          className
        )}
      >
        {children}
      </LikeButton>
    </>
  )
}
