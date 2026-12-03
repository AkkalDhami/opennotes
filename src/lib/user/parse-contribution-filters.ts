import { NoteStatus } from "@/db"
import { NOTE_STATUSES } from "@/validations/note"
import { SORT_OPTIONS, SortOption } from "@/types/profile"

const USER_CONTRIBUTION_STATUSES = NOTE_STATUSES.filter(
  (status) => status !== "REMOVED"
)

export type NotesView = "table" | "card" | "list"

export function parseParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export function parseStatus(value: string | undefined): NoteStatus | "ALL" {
  if (!value || value === "ALL") return "ALL"
  return USER_CONTRIBUTION_STATUSES.some((status) => status === value)
    ? (value as NoteStatus)
    : "ALL"
}

export function parseSort(value: string | undefined): SortOption {
  return SORT_OPTIONS.includes(value as SortOption)
    ? (value as SortOption)
    : "newest"
}

export function parseNotesView(
  value: string | undefined,
  fallback: NotesView = "table"
): NotesView {
  return value === "card" || value === "list" || value === "table"
    ? value
    : fallback
}
