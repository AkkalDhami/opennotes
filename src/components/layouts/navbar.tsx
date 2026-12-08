import { Suspense } from "react"

import { Menu01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { buttonVariants } from "@/components/ui/button"
import { Route } from "next"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { cn } from "@/lib/utils"
import { UserMenu } from "./user-menu"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Logo } from "@/components/shared/logo"
import { NAV_LINKS } from "@/constants/nav.constants"
import { Skeleton } from "@/components/ui/skeleton"
import { NavLinks } from "./nav-links"
import { CommandMenu } from "@/components/search/search-box"

export function NavbarSkeleton() {
  return (
    <header className="sticky top-0 z-40 bg-background backdrop-blur-md">
      <div className="relative z-10 mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Skeleton className="h-8 w-28" />
        <Skeleton className="hidden h-5 w-64 md:block" />
        <div className="flex items-center gap-2">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-9 w-20 rounded-md" />
          <Skeleton className="size-9 rounded-full md:hidden" />
        </div>
      </div>
    </header>
  )
}

type CurrentUserPromise = ReturnType<typeof getCurrentUser>

async function AuthenticatedNavLinks({
  userPromise,
}: {
  userPromise: CurrentUserPromise
}) {
  const user = await userPromise

  return <NavLinks isAuthenticated={Boolean(user?.id)} />
}

async function NavbarAccount({
  userPromise,
}: {
  userPromise: CurrentUserPromise
}) {
  const user = await userPromise

  if (!user?.id) {
    return (
      <Link
        href="/signin"
        className={cn(
          buttonVariants({
            variant: "default",
          }),
          "hidden px-4 md:flex"
        )}
      >
        Login
      </Link>
    )
  }

  return <UserMenu user={user} />
}

async function MobileMenuLinks({
  userPromise,
}: {
  userPromise: CurrentUserPromise
}) {
  const user = await userPromise
  const isAuthenticated = Boolean(user?.id)

  return (
    <DropdownMenuGroup>
      {NAV_LINKS.filter(
        (link) => !isAuthenticated || link.href !== "/settings"
      ).map((link) => (
        <DropdownMenuItem
          key={link.href}
          render={<Link href={link.href as Route} />}
        >
          {link.label}
        </DropdownMenuItem>
      ))}
      {!isAuthenticated && (
        <DropdownMenuItem render={<Link href={"/signin"} />}>
          Login
        </DropdownMenuItem>
      )}
    </DropdownMenuGroup>
  )
}

export function Navbar() {
  const userPromise = getCurrentUser().catch(() => null)

  return (
    <header className="sticky top-0 z-40 bg-background backdrop-blur-md">
      <div className="relative z-10 mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-6">
          <Logo />
        </div>

        <Suspense fallback={<NavLinks isAuthenticated />}>
          <AuthenticatedNavLinks userPromise={userPromise} />
        </Suspense>

        <div className="flex items-center gap-1">
          <CommandMenu compact />
          <ThemeToggle />

          <Suspense
            fallback={
              <>
                <Skeleton className="size-9 rounded-full" />
              </>
            }
          >
            <NavbarAccount userPromise={userPromise} />
          </Suspense>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  aria-label="Menu"
                  role="button"
                  className="text-muted-foreground hover:text-foreground sm:hidden"
                >
                  <HugeiconsIcon
                    icon={Menu01Icon}
                    size={24}
                    color="currentColor"
                    strokeWidth={2}
                    className="size-5"
                  />
                </button>
              }
            ></DropdownMenuTrigger>
            <DropdownMenuContent className={"w-44"}>
              <Suspense
                fallback={
                  <div className="px-3 py-2 text-sm text-muted-foreground">
                    Loading menu…
                  </div>
                }
              >
                <MobileMenuLinks userPromise={userPromise} />
              </Suspense>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
