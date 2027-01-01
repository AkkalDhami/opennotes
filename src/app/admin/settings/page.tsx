import { SettingsTabs } from "@/components/settings/settings-tabs"
import { Heading } from "@/components/ui/heading"
import { SubHeading } from "@/components/ui/sub-heading"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { requireAdmin } from "@/lib/auth/require-admin"
import { getAuthenticatedSession } from "@/lib/auth/current-session"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { getUserSessions } from "@/features/auth/auth.service"
import type { PublicSessionType } from "@/types/session"

export const metadata = {
  title: "Settings — OpenNotes",
}

export default async function SettingsPage() {
  await requireAdmin()
  const [auth, user] = await Promise.all([
    getAuthenticatedSession(),
    getCurrentUser(),
  ])
  const sessions: PublicSessionType[] = auth
    ? await getUserSessions(auth.userId, auth.sessionId)
    : []

  return (
    <DashboardContainer>
      <div className="space-y-2">
        <Heading>Settings</Heading>
        <SubHeading>
          Manage your personal preferences and interface experience.
        </SubHeading>
      </div>

      <SettingsTabs sessions={sessions} user={user} />
    </DashboardContainer>
  )
}
