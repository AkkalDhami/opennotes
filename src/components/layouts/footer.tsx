import { APP_NAME, GITHUB_REPO, PORTFOLIO_URL } from "@/constants/app.constants"
import { AxeIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Route } from "next"
import Link from "next/link"
import { Signature } from "@/components/ui/signature"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/shared/logo"

const footerGroups = [
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
    ],
  },
  {
    title: "Community",
    links: [
      { href: "/guidelines", label: "Contribution Guidelines" },
      { href: "/community", label: "Community Guidelines" },
    ],
  },
  {
    title: "Support",
    links: [{ href: "/support", label: "Help & Feedback" }],
  },
]

const linkClass =
  "text-sm text-muted-foreground transition-colors hover:text-primary"

export function Footer({
  minimal = false,
  className,
}: {
  minimal?: boolean
  className?: string
}) {
  if (minimal) {
    return (
      <footer
        className={cn("mt-6 mb-12 border-t text-muted-foreground", className)}
      >
        <div className="flex flex-col items-center justify-between gap-3 pt-6 pb-6 sm:flex-row">
          <Logo className="text-foreground" />
          <p>
            &copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.
          </p>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
          >
            <Link href="/terms" className={linkClass}>
              Terms
            </Link>
            <Link href="/privacy" className={linkClass}>
              Privacy
            </Link>
            <Link href="/support" className={linkClass}>
              Support
            </Link>
            <Link
              href={GITHUB_REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-primary"
            >
              Open source on GitHub
            </Link>
          </nav>
        </div>
      </footer>
    )
  }

  return (
    <footer className="relative mt-4 overflow-hidden px-4 text-muted-foreground lg:px-10">
      <div className="mx-auto max-w-6xl border-t pt-8 pb-6">
        <div className="grid gap-10 md:grid-cols-[1.5fr_2fr]">
          <div className="space-y-3">
            {/* <Link
              href="/"
              className="font-heading text-lg font-medium tracking-wide text-foreground"
            >
              {APP_NAME}
            </Link> */}
            <Logo className="text-foreground" />
            <p className="max-w-xs text-sm">
              Free study notes shared by students and teachers. Find notes by
              level, course, and subject, or share your own.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-8 sm:grid-cols-3"
          >
            {footerGroups.map((group) => (
              <div key={group.title} className="space-y-2">
                <p className="text-xs font-medium tracking-wider text-foreground/70 uppercase">
                  {group.title}
                </p>
                <ul className="space-y-1.5">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href as Route} className={linkClass}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-4 flex flex-col items-center justify-between gap-3 text-sm sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {APP_NAME}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <p className="flex items-center gap-1.5">
              Built with
              <HugeiconsIcon
                icon={AxeIcon}
                size={16}
                color="currentColor"
                strokeWidth={1.8}
                className="size-4"
              />
              by{" "}
              <Link
                href={PORTFOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline-offset-2 transition-colors hover:text-primary hover:underline"
              >
                Akkal Dhami
              </Link>
            </p>
            <span aria-hidden className="hidden h-3 w-px bg-border sm:block" />
            <Link
              href={GITHUB_REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-2 transition-colors hover:text-primary hover:underline"
            >
              Open source on GitHub
            </Link>
          </div>
        </div>

        <div
          aria-hidden
          className="mt-8 hidden items-center justify-center mask-b-from-40%"
        >
          <Signature
            text="Akkal Dhami."
            fontSize={20}
            color="var(--color-primary)"
          />
        </div>

        <p className="m-0 mb-[-0.2em] bg-linear-to-b from-foreground/15 to-transparent to-95% bg-clip-text pt-6 text-center font-heading text-[clamp(4rem,14vw,14rem)] leading-none whitespace-nowrap text-transparent select-none">
          {APP_NAME}
        </p>
      </div>
    </footer>
  )
}
