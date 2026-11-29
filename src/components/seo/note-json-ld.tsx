import { APP_NAME } from "@/constants/app.constants"
import {
  OPENNOTES_ORGANIZATION_ID,
  OPENNOTES_WEBSITE_ID,
  absoluteUrl,
} from "@/lib/seo"

interface NoteJsonLdProps {
  note: {
    title: string
    description: string | null
    slug: string
    subject: string
    grade: string
    publishedAt: Date | null
    updatedAt?: Date | null
    tags?: string[]
    contributor: {
      name: string
      username: string
    }
  }
}

export function NoteJsonLd({ note }: NoteJsonLdProps) {
  const url = absoluteUrl(`/notes/${note.slug}`)
  const contributorUrl = absoluteUrl(
    `/contributors/${note.contributor.username}`
  )
  const keywords = Array.from(
    new Set([note.subject, note.grade, ...(note.tags ?? [])].filter(Boolean))
  )

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LearningResource",
        "@id": `${url}#learning-resource`,
        name: note.title,
        description:
          note.description?.trim() ||
          `${note.title} — ${note.subject}${note.grade ? ` ${note.grade}` : ""} study notes shared on ${APP_NAME}.`,
        url,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": url,
        },
        isPartOf: { "@id": OPENNOTES_WEBSITE_ID },
        learningResourceType: "PDF study notes",
        educationalUse: ["Study", "Exam preparation"],
        encodingFormat: "application/pdf",
        isAccessibleForFree: true,
        about: {
          "@type": "Thing",
          name: note.subject,
        },
        educationalLevel: note.grade || undefined,
        keywords: keywords.length > 0 ? keywords : undefined,
        author: {
          "@type": "Person",
          "@id": `${contributorUrl}#profile`,
          name: note.contributor.name,
          url: contributorUrl,
        },
        datePublished: note.publishedAt?.toISOString(),
        dateModified: note.updatedAt?.toISOString(),
        publisher: { "@id": OPENNOTES_ORGANIZATION_ID },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: APP_NAME,
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Notes",
            item: absoluteUrl("/notes"),
          },
          {
            "@type": "ListItem",
            position: 3,
            name: note.title,
            item: url,
          },
        ],
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
      }}
    />
  )
}
