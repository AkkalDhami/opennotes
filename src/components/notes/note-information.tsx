import Link from "next/link"
import { Route } from "next"

import { Badge } from "@/components/ui/badge"
import { formatCompactNumber, formatFileSize } from "@/utils/format"
import { formatDate } from "@/utils/format-date"
import {
  getCategoryName,
  getCourseName,
  getEducationLevelName,
  getGradeName,
  getSubjectName,
} from "@/utils/get-edu-name"

interface NoteInformationData {
  fileSizeBytes: number | null
  pageCount: number | null
  subject: string
  category?: string | null
  educationLevel?: string | null
  course?: string | null
  grade?: string | null
  topic?: string | null
  academicYear?: string | null
  createdAt?: Date | null
  publishedAt: Date | null
  downloadCount: number
  viewCount: number
  tags?: string[] | null
}

function displayText(value?: string | null) {
  return value?.trim() || null
}

export function NoteInformation({
  note,
  linkTags = false,
  tagSearchPath = "/notes",
}: {
  note: NoteInformationData
  linkTags?: boolean
  tagSearchPath?: string
}) {
  const submittedAt = note.createdAt ? formatDate(note.createdAt) : null
  const publishedAt = note.publishedAt ? formatDate(note.publishedAt) : null
  const rows = [
    ["File size", formatFileSize(note.fileSizeBytes ?? 0)],
    [
      "Page count",
      `${formatCompactNumber(note.pageCount ?? 0)} ${note.pageCount === 1 ? "page" : "pages"}`,
    ],
    ["Subject", getSubjectName(note.subject) ?? note.subject],
    ["Category", getCategoryName(note.category) ?? displayText(note.category)],
    [
      "Educational level",
      getEducationLevelName(note.educationLevel) ??
        displayText(note.educationLevel),
    ],
    ["Course", getCourseName(note.course) ?? displayText(note.course)],
    ["Grade", getGradeName(note.grade) ?? displayText(note.grade)],
    ["Topic", displayText(note.topic)],
    ["Academic year", displayText(note.academicYear)],
    ["Submitted", submittedAt],
    ["Published", publishedAt],
    ["Downloads", note.downloadCount.toLocaleString()],
    ["Views", note.viewCount.toLocaleString()],
  ] as const

  return (
    <section
      aria-labelledby="note-information-heading"
      className="space-y-4 rounded-lg border p-4 sm:p-6"
    >
      <h2
        id="note-information-heading"
        className="text-lg font-semibold text-foreground"
      >
        Note information
      </h2>
      <dl className="grid gap-x-8 md:grid-cols-2">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex items-start justify-between gap-4 border-b py-2 text-sm"
          >
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium text-foreground">
              {value ?? "—"}
            </dd>
          </div>
        ))}
      </dl>
      {note.tags?.length ? (
        <div className="flex flex-wrap gap-2" aria-label="Note tags">
          {note.tags.map((tag) => {
            const badge = (
              <Badge variant="outline" className="rounded-full font-normal">
                #{tag}
              </Badge>
            )

            return linkTags ? (
              <Link
                key={tag}
                href={
                  `${tagSearchPath}?tags=${encodeURIComponent(tag)}` as Route
                }
              >
                {badge}
              </Link>
            ) : (
              <span key={tag}>{badge}</span>
            )
          })}
        </div>
      ) : null}
    </section>
  )
}
