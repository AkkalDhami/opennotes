"use client"
// beui.dev/micro-interactions/like-button

import { motion, useReducedMotion } from "motion/react"
import { type ComponentPropsWithRef, useState } from "react"
import { EASE_OUT, SPRING_PRESS } from "@/lib/ease"
import { cn } from "@/lib/utils"
import { HeartIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { Button, buttonVariants } from "./button"
import { VariantProps } from "class-variance-authority"

export const likeButtonMessages = {
  like: "Like",
}

export type LikeButtonMessages = typeof likeButtonMessages

export interface LikeButtonProps extends Omit<
  ComponentPropsWithRef<"button">,
  "onChange"
> {
  iconClassName?: string
  /** Whether the viewer has liked it, for controlled use. */
  liked?: boolean
  /** Whether it starts liked when uncontrolled. Default: false */
  defaultLiked?: boolean
  /** Called with the new state when the button is pressed. */
  onLikedChange?: (liked: boolean) => void
}

export const SPARKS = Array.from({ length: 8 }, (_, index) => {
  const angle = (index / 8) * Math.PI * 2 - Math.PI / 2
  const far = index % 2 === 0
  const distance = far ? 15 : 11
  return {
    id: index,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: far ? "size-1" : "size-[3px]",
    delay: far ? 0.04 : 0.07,
  }
})

export const BLOOM = { duration: 0.32, ease: EASE_OUT } as const
export const DRAIN = { duration: 0.18, ease: EASE_OUT } as const
export const SPARK = { duration: 0.42, ease: EASE_OUT } as const

export interface AnimatedFillIconProps {
  icon: IconSvgElement
  active: boolean
  className?: string
  baseIconClassName?: string
}

export function AnimatedFillIcon({
  icon,
  active,
  className,
  baseIconClassName,
}: AnimatedFillIconProps) {
  const reduce = useReducedMotion()

  return (
    <motion.span
      aria-hidden="true"
      initial={false}
      animate={{ scale: active && !reduce ? [0.7, 1] : 1 }}
      transition={SPRING_PRESS}
      className={cn("relative inline-flex", className)}
    >
      <HugeiconsIcon
        icon={icon}
        size={24}
        color="currentColor"
        strokeWidth={2}
        className={cn(
          "size-full text-muted-foreground group-hover/bookmark:text-primary",
          active && "fill-primary text-primary",
          baseIconClassName
        )}
      />
    </motion.span>
  )
}

export function LikeButton({
  liked: likedProp,
  defaultLiked = false,
  onLikedChange,
  className,
  iconClassName,
  onClick,
  children,
  ...rest
}: LikeButtonProps & VariantProps<typeof buttonVariants>) {
  const reduce = useReducedMotion()
  const [internal, setInternal] = useState(defaultLiked)
  const liked = likedProp ?? internal
  // Each like gets its own burst; 0 means none has played yet.
  const [burst, setBurst] = useState(0)

  return (
    <Button
      type="button"
      aria-pressed={liked}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        const next = !liked
        if (likedProp === undefined) setInternal(next)
        if (next) setBurst((value) => value + 1)
        onLikedChange?.(next)
      }}
      className={cn(
        "group/bookmark hover:bg-transparent disabled:opacity-100 dark:hover:bg-transparent",
        liked && "text-primary hover:text-primary",
        className
      )}
      {...rest}
    >
      <span className="relative inline-flex size-4 items-center justify-center">
        {burst > 0 && !reduce ? (
          <span
            key={burst}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-primary/70"
              initial={{ opacity: 1, scale: 0.3 }}
              animate={{ opacity: 0, scale: 1.9 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
            />
            {SPARKS.map((spark) => (
              <motion.span
                key={spark.id}
                className={cn(
                  "absolute top-1/2 left-1/2 rounded-full bg-primary",
                  spark.size
                )}
                style={{ translate: "-50% -50%" }}
                initial={{ opacity: 0, x: 0, y: 0 }}
                animate={{ opacity: [0, 1, 0], x: spark.x, y: spark.y }}
                transition={{ ...SPARK, delay: spark.delay }}
              />
            ))}
          </span>
        ) : null}
        {children ?? (
          <AnimatedFillIcon
            icon={HeartIcon}
            active={liked}
            baseIconClassName={iconClassName}
            className={cn("size-4")}
          />
        )}
      </span>
    </Button>
  )
}
