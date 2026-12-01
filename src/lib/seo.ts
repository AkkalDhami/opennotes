import {
  APP_NAME,
  BASE_GITHUB_REPO,
  GITHUB_REPO,
  PORTFOLIO_URL,
  SITE_URL,
} from "@/constants/app.constants"
import type { Metadata } from "next"

export const CREATOR_NAME = "Akkal Dhami"
export const CREATOR_URL = PORTFOLIO_URL
export const OPENNOTES_GITHUB_URL = GITHUB_REPO

export const DEFAULT_TITLE =
  "OpenNotes by Akkal Dhami — Educational Notes & PDFs"

export const DEFAULT_DESCRIPTION =
  "OpenNotes is a free educational notes and PDF-sharing platform created by Akkal Dhami for students and educators, with a focus on learners in Nepal."

export const ORGANIZATION_DESCRIPTION =
  "OpenNotes is a free, community-driven educational notes and PDF-sharing platform where students and educators can discover, view, download, publish, and organize study materials, with a focus on learners in Nepal."

export const DEFAULT_KEYWORDS = [
  "OpenNotes",
  "OpenNotes by Akkal",
  "OpenNotes by Akkal Dhami",
  "OpenNotes Akkal Dhami",
  "OpenNotes Nepal",
  "Akkal Dhami",
  "educational notes and PDFs",
  "study materials",
  "student notes",
  "academic notes",
  "SEE notes",
  "+2 notes",
  "Bachelor notes",
  "Master notes",
  "CSIT Notes",
  "BCA Notes",
]

export const DEFAULT_OG_IMAGE = "/og-image.png"

export const INDEXABLE_ROBOTS = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
} satisfies Metadata["robots"]

export function absoluteUrl(path = "") {
  return new URL(path, SITE_URL).toString()
}

export const OPENNOTES_ORGANIZATION_ID = `${absoluteUrl()}#organization`
export const OPENNOTES_WEBSITE_ID = `${absoluteUrl()}#website`
export const AKKAL_DHAMI_PERSON_ID = `${CREATOR_URL}#person`

export const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": OPENNOTES_ORGANIZATION_ID,
      name: APP_NAME,
      alternateName: ["Open Notes", "OpenNotes by Akkal"],
      url: absoluteUrl(),
      description: ORGANIZATION_DESCRIPTION,
      founder: { "@id": AKKAL_DHAMI_PERSON_ID },
      sameAs: [GITHUB_REPO],
      areaServed: {
        "@type": "Country",
        name: "Nepal",
      },
      audience: {
        "@type": "EducationalAudience",
        audienceType: ["Student", "Teacher", "Educator", "Contributor"],
      },
      knowsAbout: [
        "Educational notes",
        "Study materials",
        "PDF learning resources",
        "Nepal education system",
      ],
    },
    {
      "@type": "Person",
      "@id": AKKAL_DHAMI_PERSON_ID,
      name: CREATOR_NAME,
      url: CREATOR_URL,
      description:
        "Akkal Dhami is the creator and developer of OpenNotes, a free educational notes and PDF-sharing platform for students and educators, with a focus on learners in Nepal.",
      sameAs: [CREATOR_URL, BASE_GITHUB_REPO],
    },
    {
      "@type": "WebSite",
      "@id": OPENNOTES_WEBSITE_ID,
      url: absoluteUrl(),
      name: APP_NAME,
      alternateName: "Open Notes",
      description: ORGANIZATION_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": OPENNOTES_ORGANIZATION_ID },
      about: { "@id": OPENNOTES_ORGANIZATION_ID },
      creator: { "@id": AKKAL_DHAMI_PERSON_ID },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${absoluteUrl()}notes?q={search_term_string}`,
          encodingType: "application/x-www-form-urlencoded",
        },
        "query-input": "required name=search_term_string",
      },
    },
  ],
} as const

interface CreateMetadataOptions {
  title: string
  description?: string
  path?: string
  image?: string | null
  imageAlt?: string
  keywords?: string[]
  authors?: string[]
  type?: "website" | "article"
  publishedTime?: string
  modifiedTime?: string
  absoluteTitle?: boolean
  noIndex?: boolean
}

export function createMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "",
  image = DEFAULT_OG_IMAGE,
  imageAlt,
  keywords: pageKeywords,
  authors,
  type = "website",
  publishedTime,
  modifiedTime,
  absoluteTitle = false,
  noIndex = false,
}: CreateMetadataOptions): Metadata {
  const url = absoluteUrl(path)
  const imageUrl = image ? absoluteUrl(image) : undefined
  const keywords = Array.from(
    new Set([...(pageKeywords ?? []), ...DEFAULT_KEYWORDS])
  )
  const images = imageUrl
    ? [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt ?? `${title} — ${APP_NAME}`,
        },
      ]
    : undefined
  const commonOpenGraph = {
    siteName: APP_NAME,
    title,
    description,
    url,
    locale: "en_US",
    ...(images ? { images } : {}),
  }
  const openGraph: Metadata["openGraph"] =
    type === "article"
      ? {
          ...commonOpenGraph,
          type: "article",
          authors,
          publishedTime,
          modifiedTime,
        }
      : {
          ...commonOpenGraph,
          type: "website",
        }

  return {
    metadataBase: new URL(SITE_URL),
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    ...(authors?.length ? { authors: authors.map((name) => ({ name })) } : {}),
    alternates: {
      canonical: url,
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
        }
      : INDEXABLE_ROBOTS,
    openGraph,
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  }
}
