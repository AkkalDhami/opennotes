import { TrendingNotesSection } from "@/components/landing/trending-notes"
import { TopSubjectsSection } from "@/components/landing/top-subjects"
import { HeroSection } from "@/components/landing/hero-section"
import { Container } from "@/components/ui/container"
import { ContributorsSection } from "@/components/landing/contributors-section"
import { ContributorMedalShowcase } from "@/components/shared/medal-showcase"
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, createMetadata } from "@/lib/seo"
import { CollectionsSectionContainer } from "@/components/landing/collection-section-container"
import {
  AllContributorsSection,
  AllContributorsSectionFallback,
  type ContributorSearchParams,
} from "@/components/contributors/all-contributors-section"
import { Suspense } from "react"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { ProductBento } from "@/components/landing/product-bento"

export const metadata = createMetadata({
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
})

interface HomePageProps {
  searchParams: Promise<ContributorSearchParams>
}

export default async function Page({ searchParams }: HomePageProps) {
  const [params, currentUser] = await Promise.all([
    searchParams,
    getCurrentUser(),
  ])

  return (
    <Container className="space-y-2 pb-6">
      <HeroSection />
      {/* <LiquidGlassInfiniteGrid /> */}
      <TrendingNotesSection view="list" />
      <CollectionsSectionContainer view="list" />
      <ContributorsSection />
      <TopSubjectsSection view="list" />
      {/* <FeaturesSection /> */}
      <Suspense fallback={<AllContributorsSectionFallback />}>
        <AllContributorsSection
          searchParams={params}
          basePath="/"
          className="mx-4"
          currentUser={currentUser}
        />
      </Suspense>
      <ProductBento variant="bento" />
      <ContributorMedalShowcase className="mx-4 mt-4" minimal align="start" />
    </Container>
  )
}
