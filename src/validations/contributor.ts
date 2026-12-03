import { CONTRIBUTOR_TYPES } from "@/db"
import { z } from "zod"

export const SOCIAL_PLATFORMS = [
  "WEBSITE",
  "GITHUB",
  "LINKEDIN",
  "X",
  "FACEBOOK",
  "INSTAGRAM",
  "YOUTUBE",
] as const

export const MAX_SOCIAL_LINKS = SOCIAL_PLATFORMS.length

export const institutionTypeSchema = z.enum([
  "SCHOOL",
  "COLLEGE",
  "UNIVERSITY",
  "OTHER",
])

export const contributorTypeSchema = z.enum(CONTRIBUTOR_TYPES)

export type UpdateContributorProfileInput = z.infer<
  typeof updateContributorProfileSchema
>

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]

export const CONTRIBUTOR_TYPE_OPTIONS: {
  value: (typeof CONTRIBUTOR_TYPES)[number]
  label: string
}[] = [
  { value: "STUDENT", label: "Student" },
  { value: "TEACHER", label: "Teacher" },
  { value: "PROFESSIONAL", label: "Professional" },
  { value: "ORGANIZATION", label: "Organization" },
  { value: "INDEPENDENT", label: "Independent Contributor" },
]

export const SOCIAL_PLATFORM_OPTIONS: Record<
  SocialPlatform,
  { label: string; placeholder: string }
> = {
  WEBSITE: { label: "Website", placeholder: "yourwebsite.com" },
  GITHUB: { label: "GitHub", placeholder: "github.com/username" },
  LINKEDIN: { label: "LinkedIn", placeholder: "linkedin.com/in/username" },
  X: { label: "X", placeholder: "x.com/username" },
  FACEBOOK: { label: "Facebook", placeholder: "facebook.com/username" },
  INSTAGRAM: { label: "Instagram", placeholder: "instagram.com/username" },
  YOUTUBE: { label: "YouTube", placeholder: "youtube.com/@channel" },
}

// Hosts a link may point to for each platform. WEBSITE accepts any public host.
const ALLOWED_HOSTS: Record<Exclude<SocialPlatform, "WEBSITE">, string[]> = {
  GITHUB: ["github.com"],
  LINKEDIN: ["linkedin.com"],
  X: ["x.com", "twitter.com"],
  FACEBOOK: ["facebook.com", "fb.com"],
  INSTAGRAM: ["instagram.com"],
  YOUTUBE: ["youtube.com", "youtu.be"],
}

/** "github.com/me" -> "https://github.com/me". Other schemes are left alone and rejected below. */
function normalizeUrl(value: string) {
  return /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`
}

export const socialLinkSchema = z
  .object({
    platform: z.enum(SOCIAL_PLATFORMS),
    url: z
      .string()
      .trim()
      .min(1, "Enter a link")
      .max(2048, "That link is too long")
      .transform(normalizeUrl),
  })
  .superRefine((link, ctx) => {
    const fail = (message: string) =>
      ctx.addIssue({ code: "custom", path: ["url"], message })

    let parsed: URL
    try {
      parsed = new URL(link.url)
    } catch {
      return fail("Enter a valid link")
    }

    if (parsed.protocol !== "https:")
      return fail("Links must start with https://")
    if (parsed.username || parsed.password)
      return fail("Remove the username or password from the link")

    const host = parsed.hostname.toLowerCase().replace(/^www\./, "")

    if (link.platform === "WEBSITE") {
      const looksPublic =
        /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) &&
        !/^\d+(\.\d+){3}$/.test(host)
      if (!looksPublic) fail("Enter a public website address")
      return
    }

    const allowed = ALLOWED_HOSTS[link.platform]
    if (!allowed.some((h) => host === h || host.endsWith(`.${h}`))) {
      fail(
        `This doesn't look like a ${SOCIAL_PLATFORM_OPTIONS[link.platform].label} link`
      )
    }
  })

const optionalText = (label: string, max: number) =>
  z.string().trim().max(max, `${label} must be ${max} characters or fewer`)

/**
 * One schema for onboarding, dashboard settings and the Server Action.
 * Only `type` is required; everything else can be filled in later.
 */
export const contributorProfileSchema = z.object({
  type: z.enum(CONTRIBUTOR_TYPES, {
    message: "Choose what best describes you",
  }),
  bio: optionalText("Bio", 500),
  institutionName: optionalText("Institution", 200),
  institutionType: institutionTypeSchema.optional().or(z.literal("")),
  department: optionalText("Department", 200),
  program: optionalText("Program", 200),
  designation: optionalText("Designation", 150),
  socialLinks: z
    .array(socialLinkSchema)
    .max(MAX_SOCIAL_LINKS, "Too many links")
    .refine(
      (links) => new Set(links.map((l) => l.platform)).size === links.length,
      { message: "Each platform can only be added once" }
    ),
})

/**
 * Server-side source of truth for validating a profile update.
 * The client form should use this same schema (via zodResolver) so
 * client and server validation never drift apart — spec section 10.
 */
export const updateContributorProfileSchema = z.object({
  bio: z
    .string()
    .trim()
    .max(500, "Bio must be 500 characters or fewer")
    .optional()
    .or(z.literal("")),
  type: contributorTypeSchema,
  institutionName: z
    .string()
    .trim()
    .max(200, "Institution name is too long")
    .optional()
    .or(z.literal("")),
  institutionType: institutionTypeSchema.optional().or(z.literal("")),
  department: z
    .string()
    .trim()
    .max(200, "Department is too long")
    .optional()
    .or(z.literal("")),
  program: z
    .string()
    .trim()
    .max(200, "Program is too long")
    .optional()
    .or(z.literal("")),
  designation: z
    .string()
    .trim()
    .max(150, "Designation is too long")
    .optional()
    .or(z.literal("")),
  socialLinks: z
    .array(socialLinkSchema)
    .max(MAX_SOCIAL_LINKS, "Too many social links"),
})

export type ContributorProfileFormValues = z.infer<
  typeof contributorProfileSchema
>
