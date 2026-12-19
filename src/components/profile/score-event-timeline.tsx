import { HugeiconsIcon } from "@hugeicons/react"
import {
  Download01Icon,
  File01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons"

import type { UserScoreEvent } from "@/lib/user/get-user-activity"
import { formatDate } from "@/utils/format-date"

function getEventLabel(type: UserScoreEvent["type"]): string {
  switch (type) {
    case "NOTE_PUBLISHED":
      return "Note published"
    case "NOTE_DOWNLOADED":
      return "Note downloaded"
    case "NOTE_VIEWED":
      return "Note viewed"
    case "NOTE_REPORTED":
      return "Note reported"
    case "NOTE_REMOVED":
      return "Note removed"
    case "MANUAL_ADJUSTMENT":
      return "Score adjusted"
  }
}

function getEventIcon(type: UserScoreEvent["type"]) {
  switch (type) {
    case "NOTE_DOWNLOADED":
      return Download01Icon
    case "NOTE_VIEWED":
      return ViewIcon
    default:
      return File01Icon
  }
}

export function ScoreEventTimeline({ events }: { events: UserScoreEvent[] }) {
  return (
    <section className="space-y-4" aria-labelledby="score-events-heading">
      <div>
        <h2 id="score-events-heading" className="text-lg font-semibold">
          Recent score activity
        </h2>
        <p className="text-sm text-muted-foreground">
          Views and downloads are recorded once per note per visitor each day.
        </p>
      </div>

      {events.length === 0 ? (
        <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
          No score activity yet. Views and downloads of your published notes
          will appear here.
        </p>
      ) : (
        <ol className="divide-y rounded-lg border">
          {events.map((event) => (
            <li key={event.id} className="flex items-center gap-3 px-4 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <HugeiconsIcon
                  icon={getEventIcon(event.type)}
                  size={18}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {getEventLabel(event.type)}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {event.noteTitle ?? "Note no longer available"}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-sm font-medium tabular-nums">
                  {event.points > 0 ? "+" : ""}
                  {event.points}
                </p>
                <time
                  dateTime={event.createdAt.toISOString()}
                  className="text-xs text-muted-foreground"
                >
                  {formatDate(event.createdAt)}
                </time>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
