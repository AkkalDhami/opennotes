import { GITHUB_REPO } from "@/constants/app.constants"

const GH = GITHUB_REPO

export type NoteRef = { url: string; title?: string }

/** Absolute URL -> origin + path only. Returns undefined if not a valid absolute URL. */
function cleanUrl(raw?: string): string | undefined {
  if (!raw) return undefined
  try {
    const u = new URL(raw)
    return u.origin + u.pathname
  } catch {
    return undefined
  }
}

function issueUrl(
  template: string,
  params: Record<string, string | undefined>
) {
  const q = new URLSearchParams({ template })
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, v)
  return `${GH}/issues/new?${q.toString()}`
}

function discussionUrl(category: string) {
  return `${GH}/discussions/new?category=${encodeURIComponent(category)}`
}

function mailto(email: string, subject: string, body?: string) {
  const parts = [`subject=${encodeURIComponent(subject)}`]
  if (body) parts.push(`body=${encodeURIComponent(body)}`)
  return `mailto:${email}?${parts.join("&")}`
}

/** Props for any link that opens a GitHub page. */
export const externalLinkProps = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const

export function createEmailLinks(email: string) {
  const recipient = email.trim()

  return {
    reportNote: (note: NoteRef) =>
      mailto(
        recipient,
        `Report a note${note.title ? `: ${note.title}` : ""}`,
        `Note URL: ${cleanUrl(note.url) ?? note.url}\n\nPlease describe what is wrong with this note:\n`
      ),

    reportBug: (pageUrl?: string) =>
      mailto(
        recipient,
        "OpenNotes bug report",
        `Page URL: ${cleanUrl(pageUrl) ?? ""}\n\nWhat happened?\n\nWhat did you expect?\n\nSteps to reproduce:\n`
      ),

    suggestFeature: () =>
      mailto(
        recipient,
        "OpenNotes feature suggestion",
        "Feature idea:\n\nWhat problem would it solve?\n"
      ),

    requestNotes: () =>
      mailto(
        recipient,
        "OpenNotes note request",
        "Subject or course:\n\nNotes needed:\n"
      ),

    askQuestion: () => mailto(recipient, "OpenNotes question", "Question:\n"),

    feedback: () => mailto(recipient, "OpenNotes feedback", "Feedback:\n"),

    copyright: (note: NoteRef) =>
      mailto(
        recipient,
        `Copyright issue: ${note.title ?? "note"}`,
        `Note URL: ${cleanUrl(note.url) ?? note.url}\n\nPlease describe the copyrighted work and your claim:\n`
      ),

    contact: () => mailto(recipient, "OpenNotes contact", "How can we help?\n"),
  }
}

export const githubLinks = {
  reportNote: (note: NoteRef) =>
    issueUrl("report-note.yml", { "note-url": cleanUrl(note.url) }),

  reportBug: (pageUrl?: string) =>
    issueUrl("bug-report.yml", { "page-url": cleanUrl(pageUrl) }),

  suggestFeature: () => discussionUrl("ideas"),
  requestNotes: () => discussionUrl("note-requests"),
  askQuestion: () => discussionUrl("q-a"),
  feedback: () => discussionUrl("general"),
} as const
