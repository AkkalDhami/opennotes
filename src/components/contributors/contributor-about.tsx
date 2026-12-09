import { HugeiconsIcon } from "@hugeicons/react"
import {
  Briefcase01Icon,
  Building03Icon,
  Calendar03Icon,
  Globe02Icon,
  GraduationCapIcon,
  Layers01Icon,
} from "@hugeicons/core-free-icons"

import type { ContributorProfile } from "@/types/contributor"
import { formatDate } from "@/utils/format-date"

interface ContributorAboutProps {
  contributor: ContributorProfile
}

interface AboutDetail {
  label: string
  value: string | null
  icon: typeof Building03Icon
  href?: string
}

function getWebsiteHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

export function ContributorAbout({ contributor }: ContributorAboutProps) {
  const website = contributor.socialLinks.find(
    (link) => link.platform === "WEBSITE"
  )
  const candidates: AboutDetail[] = [
    {
      label: "Institution",
      value: contributor.institutionName,
      icon: Building03Icon,
    },
    {
      label: "Department",
      value: contributor.department,
      icon: Layers01Icon,
    },
    {
      label: "Program",
      value: contributor.program,
      icon: GraduationCapIcon,
    },
    {
      label: "Designation",
      value: contributor.designation,
      icon: Briefcase01Icon,
    },
    {
      label: "Portfolio",
      value: website ? getWebsiteHostname(website.url) : null,
      href: website?.url,
      icon: Globe02Icon,
    },
    {
      label: "Joined",
      value: formatDate(new Date(contributor.createdAt)),
      icon: Calendar03Icon,
    },
  ]
  const seenValues = new Set<string>()
  const details = candidates.flatMap(({ label, value, icon, href }) => {
    const normalizedValue = value?.trim()
    if (!normalizedValue) return []
    if (
      label === "Role" &&
      normalizedValue.toLocaleLowerCase("en-US") ===
        contributor.type.toLocaleLowerCase("en-US")
    ) {
      return []
    }

    const valueKey = normalizedValue.toLocaleLowerCase("en-US")
    if (seenValues.has(valueKey)) return []

    seenValues.add(valueKey)
    return [{ label, value: normalizedValue, icon, href }]
  })

  return (
    <section aria-labelledby="contributor-about-heading">
      <dl className="flex flex-wrap gap-x-6 gap-y-4">
        {details.map((detail) => (
          <div
            key={detail.label}
            className="flex max-w-full min-w-0 items-center gap-2.5"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <HugeiconsIcon
                icon={detail.icon}
                size={18}
                color="currentColor"
                strokeWidth={2}
                aria-hidden="true"
                className="size-4"
              />
            </span>
            <div className="max-w-64 min-w-0">
              <dt className="tracking-wirde uppercasee text-xs font-medium text-muted-foreground">
                {detail.label}
              </dt>
              <dd className="truncate text-sm font-medium" title={detail.value}>
                {detail.href ? (
                  <a
                    href={detail.href}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="underline underline-offset-2 hover:text-primary"
                  >
                    {detail.value}
                  </a>
                ) : (
                  detail.value
                )}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}
