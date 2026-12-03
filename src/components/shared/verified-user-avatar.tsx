"use client"

import { getInitials } from "@/utils/get-initials"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkBadge01Icon } from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils"

export function VerifiedUserAvatar({
  displayName,
  avatarUrl,
  className,
  size = "sm",
  emailVerified = true,
}: {
  avatarUrl?: string | null
  displayName: string
  className?: string
  size?: "sm" | "md" | "lg"
  emailVerified?: boolean
}) {
  return (
    <div className={cn("relative", className)}>
      <Avatar
        className={cn(
          "size-18 border",
          size === "sm" && "size-12",
          size === "md" && "size-16",
          size === "lg" && "size-20"
        )}
      >
        <AvatarImage
          src={avatarUrl ?? undefined}
          alt={`${displayName}'s avatar`}
        />
        <AvatarFallback
          className={cn(
            "text-lg",
            size === "md" && "text-xl",
            size === "lg" && "text-2xl"
          )}
        >
          {getInitials(displayName)}
        </AvatarFallback>
      </Avatar>
      {emailVerified && (
        <HugeiconsIcon
          icon={CheckmarkBadge01Icon}
          size={24}
          color="currentColor"
          strokeWidth={2}
          className={cn(
            "size-5",
            "absolute right-[1.34px] bottom-0.5 flex items-center justify-center rounded-full bg-background",
            emailVerified && "fill-blue-600 stroke-blue-600 text-white",
            size === "sm" && "size-3",
            size === "md" && "-right-0.5 size-4",
            size === "lg" && "right-1 size-5"
          )}
        />
      )}
    </div>
  )
}
