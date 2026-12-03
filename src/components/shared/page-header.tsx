import { Heading } from "@/components/ui/heading"
import { SubHeading } from "@/components/ui/sub-heading"
import { cn } from "@/lib/utils"
import { Highlight } from "@/components/ui/highlight"

interface UsersPageHeaderProps {
  title: string
  description?: string
  className?: string
  highlight?: string

  children?: React.ReactNode
}

export function PageHeader({
  title,
  description,
  highlight,
  children,
  className,
}: UsersPageHeaderProps) {
  const highlightedTitle =
    typeof title === "string" && highlight
      ? title.split(new RegExp(`(${highlight})`, "gi"))
      : null

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3",
        className
      )}
    >
      <div className="space-y-2">
        <Heading>
          {highlightedTitle
            ? highlightedTitle.map((part, index) =>
                part.toLowerCase() === highlight?.toLowerCase() ? (
                  <Highlight key={index} animate={false} variant="outline">
                    {part}
                  </Highlight>
                ) : (
                  part
                )
              )
            : title}
        </Heading>
        {description && <SubHeading>{description}</SubHeading>}
      </div>

      {children}
    </div>
  )
}
