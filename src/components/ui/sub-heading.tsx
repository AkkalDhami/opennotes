import { cn } from "@/lib/utils"
import React from "react"

type SubHeadingProps = {
  as?: "p" | "h3"
  children: React.ReactNode
} & React.ComponentProps<"p">

export function SubHeading({ children, as = "p", className }: SubHeadingProps) {
  const Tag = as
  return (
    <Tag
      className={cn(
        "max-w-3xl font-sans text-base text-muted-foreground sm:text-lg",
        as === "h3" && "text-lg font-medium text-foreground sm:text-xl",
        className
      )}
    >
      {children}
    </Tag>
  )
}
