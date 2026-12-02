"use client"

import * as React from "react"

import { HugeiconsIcon } from "@hugeicons/react"
import { NavMain } from "@/components/layouts/nav-main"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  Bookmark01Icon,
  FileStarIcon,
  Folder01Icon,
  HardDriveIcon,
  HeartIcon,
  Home03Icon,
  Shield01Icon,
  UserIcon,
  DashboardSquare02Icon,
  File01Icon,
  Upload01Icon,
  Settings02Icon,
  TradeUpIcon,
} from "@hugeicons/core-free-icons"
import { UserProfile } from "@/components/shared/user-profile"

import { UserType } from "@/types/auth"
import { Logo } from "@/components/shared/logo"
import { usePathname } from "next/navigation"
import { ParsedProfileCta } from "@/components/profile/profile-cta"
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@/components/ui/meter"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { formatFileSize } from "@/lib/notes/format"
import { CommandMenu } from "@/components/search/search-box"

export interface SidebarStorageUsage {
  usedBytes: number
  limitBytes: number
  remainingBytes: number
  percentage: number
}

export function UserStorageMeter({ usage }: { usage: SidebarStorageUsage }) {
  const { state, isMobile } = useSidebar()
  const isCollapsed = state === "collapsed" && !isMobile
  const isFull = usage.remainingBytes === 0
  const valueText = `${formatFileSize(usage.usedBytes)} of ${formatFileSize(usage.limitBytes)} used`
  const displayValue = `${formatFileSize(usage.usedBytes)} / ${formatFileSize(usage.limitBytes)}`

  if (isCollapsed) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <div
              tabIndex={0}
              aria-label={`Private storage: ${valueText}`}
              className={cn(
                "flex size-8 cursor-help items-center justify-center rounded-md",
                isFull ? "text-destructive" : "text-muted-foreground"
              )}
            />
          }
        >
          <HugeiconsIcon
            icon={HardDriveIcon}
            size={18}
            strokeWidth={2}
            className="sm:hidden"
          />
        </TooltipTrigger>
        <TooltipContent side="right" className="max-w-56">
          <p className="font-medium">Private storage</p>
          <p>{valueText}</p>
          <p className="text-xs opacity-80">
            Only PDFs in private collections count toward your storage limit.
          </p>
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <div className="rounded-lg border bg-card/50 p-3">
      <Meter
        value={usage.usedBytes}
        max={usage.limitBytes}
        getAriaValueText={() => valueText}
      >
        <div className="flex items-center justify-between gap-2">
          <MeterLabel className="flex items-center gap-1.5 sm:text-xs">
            <HugeiconsIcon
              icon={HardDriveIcon}
              className="size-3 sm:hidden"
              size={14}
              strokeWidth={2}
            />
            Private storage
          </MeterLabel>
          <MeterValue className="sm:text-xs">{() => displayValue}</MeterValue>
        </div>
        <MeterTrack className="mt-1 h-1.5 bg-muted">
          <MeterIndicator
            className={cn(
              usage.percentage >= 90 ? "bg-destructive" : "bg-primary"
            )}
          />
        </MeterTrack>
        <p
          className={cn(
            "leading-snug text-muted-foreground sm:text-xs",
            isFull && "text-destructive"
          )}
        >
          {isFull
            ? "Storage full. Remove a private PDF or its private-collection link."
            : "Only PDFs in private collections count toward your storage limit."}
        </p>
      </Meter>
    </div>
  )
}

export const USER_SIDEBAR_ITEMS = [
  {
    title: "Home",
    url: "/",
    icon: Home03Icon,
  },
  {
    title: "Dashboard",
    url: "/profile/dashboard",
    icon: DashboardSquare02Icon,
  },

  {
    title: "My Profile",
    url: "/profile/profile",
    icon: UserIcon,
  },
  {
    title: "My Notes",
    url: "/profile/notes",
    icon: File01Icon,
  },
  {
    title: "Saved Notes",
    url: "/profile/saved-notes",
    icon: HeartIcon,
  },
  {
    title: "My Collections",
    url: "/profile/collections",
    icon: Folder01Icon,
  },
  {
    title: "Saved Collections",
    url: "/profile/saved-collections",
    icon: Bookmark01Icon,
  },
  {
    title: "My Contributions",
    url: "/profile/contributions",
    icon: FileStarIcon,
  },
  {
    title: "My Activities",
    url: "/profile/activity",
    icon: TradeUpIcon,
  },
  {
    title: "Contribute",
    url: "/profile/contribute",
    icon: Upload01Icon,
  },

  {
    title: "Settings",
    url: "/profile/settings",
    icon: Settings02Icon,
  },
]

export function UserSidebar({
  user,
  storageSlot,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  user: UserType
  storageSlot: React.ReactNode
}) {
  const pathname = usePathname()
  const navItems =
    user.role === "ADMIN"
      ? [
          {
            title: "Admin Dashboard",
            url: "/admin/dashboard",
            icon: Shield01Icon,
          },
          ...USER_SIDEBAR_ITEMS,
        ]
      : USER_SIDEBAR_ITEMS

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="mt-2 flex items-center gap-2">
              <Logo />
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="no-scrollbar scroll-fade-y scrollbar-none gap-1 py-5">
        <SidebarMenu className="px-2">
          <CommandMenu />
        </SidebarMenu>
        <NavMain items={navItems} />
        <ParsedProfileCta pathname={pathname} />
      </SidebarContent>

      <SidebarFooter>
        <div className="px-1 pb-1">{storageSlot}</div>
        <UserProfile user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
