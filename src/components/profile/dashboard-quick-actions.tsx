import Link from "next/link"
import { HugeiconsIcon, IconSvgElement } from "@hugeicons/react"
import {
  BookOpen01Icon,
  HeartIcon,
  Folder01Icon,
  Settings02Icon,
  Bookmark01Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import { Route } from "next"
import { SubHeading } from "@/components/ui/sub-heading"

const ACTIONS: { icon: IconSvgElement; label: string; href: string }[] = [
  {
    icon: Upload01Icon,
    label: "Share Notes",
    href: "/profile/contribute",
  },
  {
    icon: BookOpen01Icon,
    label: "My Notes",
    href: "/profile/notes",
  },
  {
    icon: HeartIcon,
    label: "Saved Notes",
    href: "/profile/saved-notes",
  },
  {
    icon: Folder01Icon,
    label: "Collections",
    href: "/profile/collections",
  },
  {
    icon: Bookmark01Icon,
    label: "Saved Collections",
    href: "/saved-collections",
  },
  {
    icon: Settings02Icon,
    label: "Settings",
    href: "/profile/settings",
  },
]

export function DashboardQuickActions() {
  return (
    <section className="space-y-3">
      <SubHeading as="h3">Quick actions</SubHeading>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {ACTIONS.map((action) => (
          <Button
            key={action.label}
            variant="outline"
            nativeButton={false}
            className="h-auto flex-col gap-2 py-4"
            render={
              <Link href={action.href as Route}>
                <HugeiconsIcon
                  icon={action.icon}
                  size={18}
                  color="currentColor"
                  strokeWidth={2}
                  className="size-4.5"
                />
                <span className="text-xs font-medium">{action.label}</span>
              </Link>
            }
          />
        ))}
      </div>
    </section>
  )
}
