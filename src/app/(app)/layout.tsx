import { Suspense } from "react"

import { Footer } from "@/components/layouts/footer"
import { Navbar, NavbarSkeleton } from "@/components/layouts/navbar"
import { BackToTop } from "@/components/shared/back-to-top"
import { SearchBoxProvider } from "@/components/search/search-box"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SearchBoxProvider scope="public">
      <div className="relative min-h-screen w-full bg-background">
        <Suspense fallback={<NavbarSkeleton />}>
          <Navbar />
        </Suspense>
        <main className="relative max-w-svw overflow-x-hidden">{children} </main>
        <Footer />

        <BackToTop />
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-[calc(--spacing(24)+env(safe-area-inset-bottom,0))] bg-linear-to-b from-transparent from-[calc(env(safe-area-inset-bottom,0%))] to-background mask-linear-[to_top,var(--background)_15%,transparent] backdrop-blur-[1px]"></div>
      </div>
    </SearchBoxProvider>
  )
}
