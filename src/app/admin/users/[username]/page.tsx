import Link from "next/link"
import { notFound } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeft01Icon,
  Calendar04Icon,
  Download02Icon,
  EyeIcon,
  File01Icon,
  Login01Icon,
} from "@hugeicons/core-free-icons"

import { Badge } from "@/components/ui/badge"
import { DashboardContainer } from "@/components/ui/dashboard-container"
import { Heading } from "@/components/ui/heading"
import { UserAvatar } from "@/components/admin/users/user-avatar"
import { UserRoleControl } from "@/components/admin/users/user-role-control"
import { requireAdmin } from "@/lib/auth/require-admin"
import { getAdminUserDetails } from "@/lib/admin/users"
import { formatDate } from "@/utils/format-date"

export const metadata = {
  title: "User details · Admin",
  description: "Review and manage a platform user.",
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en").format(value)
}

function statusVariant(
  status: string
): "default" | "outline" | "warning" | "success" | "error" {
  switch (status) {
    case "PUBLISHED":
      return "success"
    case "PENDING_REVIEW":
      return "warning"
    case "REJECTED":
      return "error"
    case "REMOVED":
      return "outline"
    default:
      return "outline"
  }
}

function readableStatus(status: string): string {
  return status.replaceAll("_", " ").toLowerCase()
}

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  await requireAdmin()
  const { username } = await params
  const details = await getAdminUserDetails(username)
  if (!details) notFound()

  const { user, stats, notes: recentNotes, loginEvents } = details
  const displayName = user.name ?? "Unnamed user"

  const statItems = [
    { label: "All notes", value: stats.totalNotes, icon: File01Icon },
    { label: "Published", value: stats.publishedNotes, icon: File01Icon },
    { label: "In review", value: stats.pendingNotes, icon: File01Icon },
    { label: "Downloads", value: stats.totalDownloads, icon: Download02Icon },
    { label: "Views", value: stats.totalViews, icon: EyeIcon },
  ]

  return (
    <DashboardContainer>
      <div className="space-y-5">
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} aria-hidden="true" />
          All users
        </Link>

        <div className="flex flex-col justify-between gap-5 border-b pb-6 sm:flex-row sm:items-start">
          <div className="flex min-w-0 items-center gap-4">
            <UserAvatar
              name={user.name}
              avatarUrl={user.avatar}
              className="size-16 text-lg"
            />
            <div className="min-w-0">
              <Heading className="truncate">{displayName}</Heading>
              <p className="truncate text-sm text-muted-foreground">
                @{user.username} · {user.email}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge variant={user.emailVerified ? "success" : "outline"}>
                  {user.emailVerified ? "Email verified" : "Email not verified"}
                </Badge>
                {user.contributorProfile?.isVerified && (
                  <Badge variant="secondary">Verified contributor</Badge>
                )}
              </div>
            </div>
          </div>
          <UserRoleControl userId={user.id} role={user.role} />
        </div>

        <section
          aria-label="User contribution totals"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          {statItems.map((item) => (
            <div key={item.label} className="rounded-lg border p-4">
              <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
                {item.label}
                <HugeiconsIcon icon={item.icon} size={16} aria-hidden="true" />
              </div>
              <p className="mt-3 text-2xl font-semibold tabular-nums">
                {formatNumber(item.value)}
              </p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-lg border p-5">
            <h2 className="text-base font-semibold">Account details</h2>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Joined</dt>
                <dd className="mt-1 flex items-center gap-2">
                  <HugeiconsIcon
                    icon={Calendar04Icon}
                    size={15}
                    aria-hidden="true"
                  />
                  {formatDate(user.createdAt, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Sign-in providers</dt>
                <dd className="mt-1">
                  {user.providers.length > 0
                    ? user.providers.join(", ")
                    : "No linked provider found"}
                </dd>
              </div>
              {user.contributorProfile && (
                <>
                  <div>
                    <dt className="text-muted-foreground">Contributor type</dt>
                    <dd className="mt-1">
                      {user.contributorProfile.type.toLowerCase()}
                    </dd>
                  </div>
                  {user.contributorProfile.institutionName && (
                    <div>
                      <dt className="text-muted-foreground">Institution</dt>
                      <dd className="mt-1">
                        {user.contributorProfile.institutionName}
                      </dd>
                    </div>
                  )}
                  {user.contributorProfile.bio && (
                    <div className="sm:col-span-2">
                      <dt className="text-muted-foreground">Contributor bio</dt>
                      <dd className="mt-1 whitespace-pre-wrap">
                        {user.contributorProfile.bio}
                      </dd>
                    </div>
                  )}
                </>
              )}
            </dl>
          </div>

          <div className="space-y-4 rounded-lg border p-5">
            <div className="flex items-center gap-2">
              <HugeiconsIcon icon={Login01Icon} size={17} aria-hidden="true" />
              <h2 className="text-base font-semibold">Recent sign-ins</h2>
            </div>
            {loginEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No sign-ins have been recorded since activity tracking was
                enabled.
              </p>
            ) : (
              <ul className="divide-y">
                {loginEvents.map((event) => (
                  <li
                    key={event.id}
                    className="flex flex-wrap justify-between gap-2 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {event.provider} · {event.device}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {event.deviceDetail}
                        {event.location ? ` · ${event.location}` : ""}
                      </p>
                    </div>
                    <time
                      dateTime={event.createdAt.toISOString()}
                      className="text-xs text-muted-foreground"
                    >
                      {formatDate(event.createdAt, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Recent notes</h2>
              <p className="text-sm text-muted-foreground">
                Latest notes created by this account.
              </p>
            </div>
            <span className="text-sm text-muted-foreground">
              {stats.totalNotes} total
            </span>
          </div>

          {recentNotes.length === 0 ? (
            <div className="rounded-lg border border-dashed px-6 py-10 text-center">
              <p className="text-sm text-muted-foreground">
                This user has not created any notes.
              </p>
            </div>
          ) : (
            <div className="divide-y rounded-lg border">
              {recentNotes.map((note) => (
                <div
                  key={note.id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/notes/${note.id}`}
                      className="font-medium underline-offset-2 hover:underline"
                    >
                      {note.title}
                    </Link>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {note.subject} · {formatDate(note.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <Badge variant={statusVariant(note.status)}>
                      {readableStatus(note.status)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatNumber(note.viewCount)} views
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatNumber(note.downloadCount)} downloads
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <Link
          href={`/contributors/${user.username}`}
          className="inline-flex items-center gap-2 text-sm text-primary underline-offset-4 hover:underline"
        >
          Public contributor profile
          <span className="sr-only"> for {displayName}</span>
        </Link>
      </div>
    </DashboardContainer>
  )
}
