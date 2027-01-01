import type { Metadata } from "next"

import {
  AdminActivityFeed,
  type AdminActivityFilter,
} from "@/components/admin/activity/admin-activity-feed"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { Heading } from "@/components/ui/heading"
import { SubHeading } from "@/components/ui/sub-heading"
import { requireAdmin } from "@/lib/auth/require-admin"
import { getRecentActivity } from "@/lib/admin/dashboard/get-recent-activity"

export const metadata: Metadata = {
  title: "Activity",
  description: "Review recent sign-ins and platform activity.",
}

const VALID_FILTERS: readonly AdminActivityFilter[] = [
  "all",
  "sign-ins",
  "accounts",
  "notes",
  "reports",
]

export default async function AdminActivityPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[] }>
}) {
  await requireAdmin()
  const params = await searchParams
  const type = Array.isArray(params.type) ? params.type[0] : params.type
  const filter = VALID_FILTERS.find((value) => value === type) ?? "all"
  const events = await getRecentActivity(100)

  return (
    <DashboardContainer>
      <div className="space-y-2 border-b pb-5">
        <Heading>Platform activity</Heading>
        <SubHeading>
          Recent account activity, note moderation, reports, and sign-ins.
        </SubHeading>
      </div>
      <AdminActivityFeed events={events} filter={filter} />
    </DashboardContainer>
  )
}
