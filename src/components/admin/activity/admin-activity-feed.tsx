import Link from "next/link"
import type { Route } from "next"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import {
  CheckmarkBadge01Icon,
  Delete02Icon,
  FileUploadIcon,
  Flag02Icon,
  Login01Icon,
  UserAdd01Icon,
} from "@hugeicons/core-free-icons"

import type { ActivityEvent } from "@/lib/admin/dashboard/get-recent-activity"
import { formatRelativeTime } from "@/lib/admin/dashboard/format-relative-time"
import { formatDate } from "@/utils/format-date"

export type AdminActivityFilter =
  "all" | "sign-ins" | "accounts" | "notes" | "reports"

const FILTERS: { value: AdminActivityFilter; label: string }[] = [
  { value: "all", label: "All activity" },
  { value: "sign-ins", label: "Sign-ins" },
  { value: "accounts", label: "Accounts" },
  { value: "notes", label: "Notes" },
  { value: "reports", label: "Reports" },
]

const EVENT_ICON: Record<ActivityEvent["type"], IconSvgElement> = {
  USER_JOINED: UserAdd01Icon,
  USER_SIGNED_IN: Login01Icon,
  NOTE_SUBMITTED: FileUploadIcon,
  NOTE_PUBLISHED: CheckmarkBadge01Icon,
  NOTE_REJECTED: Delete02Icon,
  NOTE_REMOVED: Delete02Icon,
  REPORT_SUBMITTED: Flag02Icon,
}

const EVENT_COLOR: Record<ActivityEvent["type"], string> = {
  USER_JOINED: "border-blue-500/20 bg-blue-500/10 text-blue-600",
  USER_SIGNED_IN: "border-violet-500/20 bg-violet-500/10 text-violet-600",
  NOTE_SUBMITTED: "border-amber-500/20 bg-amber-500/10 text-amber-600",
  NOTE_PUBLISHED: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
  NOTE_REJECTED: "border-rose-500/20 bg-rose-500/10 text-rose-600",
  NOTE_REMOVED: "border-zinc-500/20 bg-zinc-500/10 text-zinc-600",
  REPORT_SUBMITTED: "border-orange-500/20 bg-orange-500/10 text-orange-600",
}

function isInFilter(
  event: ActivityEvent,
  filter: AdminActivityFilter
): boolean {
  if (filter === "all") return true
  if (filter === "sign-ins") return event.type === "USER_SIGNED_IN"
  if (filter === "accounts") return event.type === "USER_JOINED"
  if (filter === "reports") return event.type === "REPORT_SUBMITTED"
  return event.type.startsWith("NOTE_")
}

function getEventAction(event: ActivityEvent): string {
  switch (event.type) {
    case "USER_JOINED":
      return "joined the platform"
    case "USER_SIGNED_IN":
      return `signed in with ${event.provider}`
    case "NOTE_SUBMITTED":
      return "submitted a note"
    case "NOTE_PUBLISHED":
      return "published a note"
    case "NOTE_REJECTED":
      return "had a note rejected"
    case "NOTE_REMOVED":
      return "had a note removed"
    case "REPORT_SUBMITTED":
      return "reported a note"
  }
}

function getEventHref(event: ActivityEvent): Route | null {
  switch (event.type) {
    case "NOTE_SUBMITTED":
    case "NOTE_PUBLISHED":
    case "NOTE_REJECTED":
    case "NOTE_REMOVED":
    case "REPORT_SUBMITTED":
      return `/admin/notes/${event.noteId}` as Route
    default:
      return null
  }
}

function getActorHref(event: ActivityEvent): Route | null {
  return event.username ? (`/admin/users/${event.username}` as Route) : null
}

export function AdminActivityFeed({
  events,
  filter,
}: {
  events: ActivityEvent[]
  filter: AdminActivityFilter
}) {
  const filteredEvents = events.filter((event) => isInFilter(event, filter))

  return (
    <section aria-label="Platform activity" className="space-y-4">
      <nav
        aria-label="Filter platform activity"
        className="flex flex-wrap gap-2 border-b pb-3"
      >
        {FILTERS.map((item) => {
          const href =
            item.value === "all"
              ? "/admin/activity"
              : `/admin/activity?type=${item.value}`

          return (
            <Link
              key={item.value}
              href={href as Route}
              aria-current={filter === item.value ? "page" : undefined}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                filter === item.value
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>

      {filteredEvents.length === 0 ? (
        <div className="rounded-lg border border-dashed px-6 py-12 text-center">
          <h2 className="font-medium">No activity for this filter</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another activity type or check back after more platform events.
          </p>
        </div>
      ) : (
        <ol className="divide-y rounded-lg border">
          {filteredEvents.map((event) => {
            const actorHref = getActorHref(event)
            const eventHref = getEventHref(event)
            const noteTitle =
              event.type === "USER_JOINED" || event.type === "USER_SIGNED_IN"
                ? null
                : event.noteTitle

            return (
              <li
                key={event.id}
                className="flex gap-3 px-4 py-4 sm:gap-4 sm:px-5"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border ${EVENT_COLOR[event.type]}`}
                >
                  <HugeiconsIcon
                    icon={EVENT_ICON[event.type]}
                    size={17}
                    strokeWidth={2}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-6">
                    {actorHref ? (
                      <Link
                        href={actorHref}
                        className="font-medium text-foreground underline-offset-2 hover:underline"
                      >
                        {event.actor}
                      </Link>
                    ) : (
                      <span className="font-medium">
                        {event.actor ?? "An anonymous visitor"}
                      </span>
                    )}{" "}
                    <span className="text-muted-foreground">
                      {getEventAction(event)}
                    </span>
                    {noteTitle && (
                      <>
                        {" "}
                        <Link
                          href={eventHref ?? ("/admin/notes" as Route)}
                          className="font-medium underline-offset-2 hover:underline"
                        >
                          &ldquo;{noteTitle}&rdquo;
                        </Link>
                      </>
                    )}
                  </p>

                  {event.type === "USER_SIGNED_IN" && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {event.deviceDetail}
                      {event.location ? ` · ${event.location}` : ""}
                    </p>
                  )}

                  <time
                    dateTime={event.timestamp.toISOString()}
                    title={formatDate(event.timestamp, {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                    className="mt-1 block text-xs text-muted-foreground"
                  >
                    {formatRelativeTime(event.timestamp)}
                  </time>
                </div>
              </li>
            )
          })}
        </ol>
      )}
      <p className="text-xs text-muted-foreground">
        Showing the most recent recorded events. Sign-in history is retained
        from when tracking was enabled.
      </p>
    </section>
  )
}
