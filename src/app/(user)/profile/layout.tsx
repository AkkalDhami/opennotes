import { AdminBreadcrumb } from "@/components/admin/admin-breadcrumb"
import { Footer } from "@/components/layouts/footer"
import { MobileNav } from "@/components/layouts/mobile-nav"

import {
  USER_SIDEBAR_ITEMS,
  UserSidebar,
  UserStorageMeter,
  type SidebarStorageUsage,
} from "@/components/layouts/user-sidebar"
import { Logo } from "@/components/shared/logo"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { SearchBox, SearchBoxProvider } from "@/components/search/search-box"

import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { getUserStorageUsage } from "@/lib/user/storage"
import { Metadata } from "next"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { BackToTop } from "@/components/shared/back-to-top"

export const metadata: Metadata = {
  title: {
    default: "OpenNotes",
    template: "%s | User | OpenNotes",
  },
  // robots: {
  //   index: false,
  //   follow: false,
  // },
}

/** Signed-in only: the layout reads the auth cookie, so nothing here is static. */
export const dynamic = "force-dynamic"

async function UserStorageContent({
  usagePromise,
}: {
  usagePromise: Promise<SidebarStorageUsage>
}) {
  const storageUsage = await usagePromise

  return <UserStorageMeter usage={storageUsage} />
}

export default function UserLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<UserLayoutFallback />}>
      <AuthenticatedUserLayout>{children}</AuthenticatedUserLayout>
    </Suspense>
  )
}

async function AuthenticatedUserLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user || !user.name || !user.username) {
    return redirect("/signin?next=/profile")
  }

  const storageUsagePromise = getUserStorageUsage(user.id)
  const storageSlot = (
    <Suspense fallback={<Skeleton className="h-20 w-full rounded-lg" />}>
      <UserStorageContent usagePromise={storageUsagePromise} />
    </Suspense>
  )

  return (
    <SearchBoxProvider scope="user">
      <SidebarProvider>
        <UserSidebar
          user={{
            id: user.id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            role: user.role,
            username: user.username,
            emailVerified: user.emailVerified ?? false,
            avatarId: user.avatarId,
          }}
          storageSlot={storageSlot}
        />
        <SidebarInset>
          <header className="sticky top-0 right-0 left-0 z-50 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background px-4 sm:h-16 sm:px-0 sm:pr-6">
            <div className="sm:hidden">
              <Logo />
            </div>
            <div className="hidden items-center gap-4 px-3 sm:flex">
              <SidebarTrigger />
              <Separator orientation="vertical" className="mt-2 h-4" />
              <AdminBreadcrumb />
            </div>

            <div className="flex items-center gap-1">
              <SearchBox compact />
              <ThemeToggle />
            </div>
          </header>

          <MobileNav items={USER_SIDEBAR_ITEMS} storageSlot={storageSlot} />

          <div className="flex flex-1 flex-col gap-4 px-6 pt-6 pb-8">
            {children}
            <Footer minimal />
          </div>

          <BackToTop />
        </SidebarInset>
      </SidebarProvider>
    </SearchBoxProvider>
  )
}

function UserLayoutFallback() {
  const storageSlot = <Skeleton className="h-20 w-full rounded-lg" />

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="mt-2 px-2">
            <Skeleton className="h-8 w-36" />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <div className="space-y-3 px-4 py-5">
            <Skeleton className="h-9 w-full" />
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} className="h-8 w-full" />
            ))}
          </div>
        </SidebarContent>
        <SidebarFooter>
          <div className="px-1 pb-1">{storageSlot}</div>
          <Skeleton className="h-12 w-full rounded-lg" />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 right-0 left-0 z-50 flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-background px-4 sm:h-16 sm:px-0 sm:pr-6">
          <div className="sm:hidden">
            <Logo />
          </div>
          <div className="hidden items-center gap-4 px-3 sm:flex">
            <SidebarTrigger />
            <Separator orientation="vertical" className="mt-2 h-4" />
            <Skeleton className="h-5 w-36" />
          </div>
          <div className="flex items-center gap-1">
            <Skeleton className="size-9 rounded-md" />
            <ThemeToggle />
          </div>
        </header>

        <MobileNav items={USER_SIDEBAR_ITEMS} storageSlot={storageSlot} />

        <div className="flex flex-1 flex-col gap-4 px-6 pt-6 pb-8">
          <div className="space-y-2">
            <Skeleton className="h-8 w-56 max-w-full" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <Skeleton className="h-64 w-full rounded-lg" />
          <Footer minimal />
        </div>

        <BackToTop />
      </SidebarInset>
    </SidebarProvider>
  )
}
