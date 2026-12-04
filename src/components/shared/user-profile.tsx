"use client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  UnfoldMoreIcon,
  LogoutIcon,
  UserIcon,
} from "@hugeicons/core-free-icons"
import { UserType } from "@/types/auth"
import { useModal } from "@/hooks/use-modal-store"
import { toast } from "react-hot-toast"
import { useState } from "react"
import { VerifiedUserAvatar } from "./verified-user-avatar"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { LogoutAlertDialog } from "@/components/settings/sessions/logout-alert-dialog"
import { cn } from "@/lib/utils"
import { THEME_PREVIEWS, ThemeName } from "@/lib/appearance/themes"
import { useAppearanceStore } from "@/hooks/use-appearance-store"
import { FontSelector } from "@/components/settings/font-selector"
import { DarkModeVariantSelector } from "@/components/settings/theme-selector"

export function UserProfile({ user }: { user: UserType }) {
  const { isMobile } = useSidebar()
  const { open } = useModal()
  const router = useRouter()
  const [logoutOpen, setLogoutOpen] = useState(false)
  const theme = useAppearanceStore((s) => s.theme)
  const setTheme = useAppearanceStore((s) => s.setTheme)

  function handleLogoutSuccess() {
    toast.success("Logout successfully")
    router.refresh()
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant={"ghost"} className="h-16 w-full" />}
          >
            <VerifiedUserAvatar
              displayName={user.name}
              avatarUrl={user.avatar}
            />
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{user.name}</span>
              <span className="truncate text-xs">@{user.username}</span>
            </div>
            <HugeiconsIcon
              icon={UnfoldMoreIcon}
              strokeWidth={2}
              className="ml-auto size-4"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-fit"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <VerifiedUserAvatar
                    displayName={user.name}
                    avatarUrl={user.avatar}
                  />

                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <h4 className="truncate text-lg font-medium text-foreground">
                      {user.name}
                    </h4>
                    <span className="truncate text-sm">{user.email}</span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() =>
                  open("update-profile", {
                    profile: {
                      id: user.id,
                      name: user.name,
                      username: user.username,
                      avatar: user.avatar,
                      avatarId: user.avatarId,
                    },
                  })
                }
              >
                <HugeiconsIcon icon={UserIcon} strokeWidth={2} />
                Update Profile
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuLabel className="mt-2">
                Color theme
              </DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={theme}
                onValueChange={(value) => setTheme(value as ThemeName)}
                className="grid grid-cols-7 gap-1.5 px-2 py-1"
              >
                {THEME_PREVIEWS.map((t) => {
                  const label = `${t.name} theme: ${t.description}`

                  return (
                    <DropdownMenuRadioItem
                      key={t.id}
                      value={t.id}
                      aria-label={label}
                      title={label}
                      style={{ backgroundColor: t.preview.primary }}
                      className={cn(
                        "size-7 cursor-pointer justify-center rounded-full border-2 border-background p-0 ring-1 ring-border",
                        "**:data-[slot=dropdown-menu-radio-item-indicator]:hidden",
                        "aria-checked:ring-2 aria-checked:ring-primary aria-checked:ring-offset-2 aria-checked:ring-offset-background"
                      )}
                    ></DropdownMenuRadioItem>
                  )
                })}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup className={"mb-3"}>
              <DropdownMenuLabel className="mt-0">
                Dark mode variant
              </DropdownMenuLabel>
              <DarkModeVariantSelector className="px-2" />
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuLabel className="mt-2">
                Heading Font
              </DropdownMenuLabel>
              <FontSelector
                category="heading"
                selectorClassName="sm:w-[94%] mb-1 mx-2"
              />
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuLabel className="mt-2">Body Font</DropdownMenuLabel>
              <FontSelector
                category="body"
                selectorClassName="sm:w-[94%] mb-1 mx-2"
              />
            </DropdownMenuGroup>

            {/* <DropdownMenuSeparator /> */}

            <DropdownMenuItem
              onClick={() => setLogoutOpen(true)}
              variant="destructive"
              className="hidden"
            >
              <HugeiconsIcon icon={LogoutIcon} strokeWidth={2} />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
      <LogoutAlertDialog
        intent={{ kind: "current" }}
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        onSuccess={handleLogoutSuccess}
      />
    </SidebarMenu>
  )
}
