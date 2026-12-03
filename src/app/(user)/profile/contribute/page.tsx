import { Metadata } from "next"

import { ContributionForm } from "@/components/contributions/contribution-form"
import { PageHeader } from "@/components/shared/page-header"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { APP_NAME } from "@/constants/app.constants"
import { ContributionHeader } from "@/app/(app)/contribution/page"

export const metadata: Metadata = {
  title: "Contribute",
  description: `Share your study notes with the ${APP_NAME} community.`,
}

export default function ProfileContributePage() {
  return (
    <DashboardContainer>
      <PageHeader
        title="Share your notes"
        highlight="notes"
        description="Upload a PDF and share your knowledge with other students."
      />

      <div className="max-w-5xl space-y-6">
        <ContributionHeader />
        <ContributionForm returnTo="/profile/dashboard" />
      </div>
    </DashboardContainer>
  )
}
