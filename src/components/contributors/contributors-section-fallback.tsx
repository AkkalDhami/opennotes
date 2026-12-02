import { ContributorCardSkeleton } from "@/components/contributors/contributor-card-skeleton"
import { Heading } from "@/components/ui/heading"
import { SubHeading } from "@/components/ui/sub-heading"
import { Highlight } from "@/components/ui/highlight"

export function ContributorsSectionFallback() {
  return (
    <div>
      <div className="space-y-2">
        <Heading id="top-contributors-heading">
          Top{" "}
          <Highlight animate={false} color="var(--primary)" variant="outline">
            Contributors
          </Highlight>
        </Heading>
        <SubHeading>
          Celebrating the members who help make learning more accessible through
          shared knowledge.
        </SubHeading>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <ContributorCardSkeleton key={index} className="h-full" />
        ))}
      </div>
    </div>
  )
}
