import type { Metadata, Route } from "next"
import {
  createEmailLinks,
  externalLinkProps,
  githubLinks,
} from "@/lib/feedback-links"
import { env } from "@/configs/env"
import { Container } from "@/components/ui/container"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { PageHeader } from "@/components/shared/page-header"
import { SubHeading } from "@/components/ui/sub-heading"

const emailLinks = createEmailLinks(env.ADMIN_EMAIL)

export const metadata: Metadata = {
  title: "Help & Feedback",
  description:
    "Email is the primary way to get help or share feedback. GitHub channels are optional and public.",
}

type Channel = {
  title: string
  when: string
  href: string
  label: string
  external: boolean
}

const emailChannels: Channel[] = [
  {
    title: "Contact support",
    when: "Questions, account matters, harassment, private information or anything you don't want public.",
    href: emailLinks.contact(),
    label: "Email support",
    external: false,
  },
  {
    title: "Report a note",
    when: "A note is wrong, misleading, spam, a duplicate or unreadable. Email the note URL and details.",
    href: emailLinks.reportNote({ url: "" }),
    label: "Email a note report",
    external: false,
  },
  {
    title: "Report a bug",
    when: "Something on OpenNotes is broken or behaves unexpectedly. Email the page URL and what happened.",
    href: emailLinks.reportBug(),
    label: "Email a bug report",
    external: false,
  },
  {
    title: "Ask a question",
    when: "You need help using OpenNotes. No GitHub account is needed.",
    href: emailLinks.askQuestion(),
    label: "Email a question",
    external: false,
  },
  {
    title: "Suggest a feature",
    when: "You have an idea that would make OpenNotes better.",
    href: emailLinks.suggestFeature(),
    label: "Email an idea",
    external: false,
  },
  {
    title: "Request notes",
    when: "You need notes on a subject or course that isn't covered yet.",
    href: emailLinks.requestNotes(),
    label: "Request notes by email",
    external: false,
  },
  {
    title: "General feedback",
    when: "Anything else you want to share with the OpenNotes team.",
    href: emailLinks.feedback(),
    label: "Email feedback",
    external: false,
  },
  {
    title: "Copyright issues",
    when: "You own content that appears in a note. Include the note URL and details of your claim.",
    href: emailLinks.copyright({ url: "" }),
    label: "Email a copyright claim",
    external: false,
  },
]

const githubChannels: Channel[] = [
  {
    title: "Report a note",
    when: "A note is wrong, misleading, spam, a duplicate or unreadable. Opens a public GitHub issue, so keep personal details out.",
    href: githubLinks.reportNote({ url: "" }),
    label: "Open report form",
    external: true,
  },
  {
    title: "Report a bug",
    when: "Something on OpenNotes is broken or behaves unexpectedly.",
    href: githubLinks.reportBug(),
    label: "Report a bug",
    external: true,
  },
  {
    title: "Suggest a feature",
    when: "You have an idea that would make OpenNotes better.",
    href: githubLinks.suggestFeature(),
    label: "Share an idea",
    external: true,
  },
  {
    title: "Request notes",
    when: "You need notes on a subject or course that isn't covered yet.",
    href: githubLinks.requestNotes(),
    label: "Request notes",
    external: true,
  },
  {
    title: "Ask a question",
    when: "You need help using OpenNotes.",
    href: githubLinks.askQuestion(),
    label: "Ask in Q&A",
    external: true,
  },
  {
    title: "General feedback",
    when: "Anything else you want to tell us publicly.",
    href: githubLinks.feedback(),
    label: "Start a discussion",
    external: true,
  },
]

function ChannelCard({ channel }: { channel: Channel }) {
  return (
    <li className="flex flex-col rounded-lg border bg-card p-4">
      <h3 className="text-base font-medium">{channel.title}</h3>
      <p className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">
        {channel.when}
      </p>
      <Link
        href={channel.href as Route}
        {...(channel.external ? externalLinkProps : {})}
        className={cn(
          "mt-4",
          buttonVariants({
            variant: "outline",
          })
        )}
      >
        {channel.label}
        {channel.external && (
          <span className="sr-only"> (opens in a new tab)</span>
        )}
      </Link>
    </li>
  )
}

function Group({
  title,
  description,
  channels,
}: {
  title: string
  description: string
  channels: Channel[]
}) {
  return (
    <section className="space-y-3">
      <div>
        <SubHeading as="h3">{title}</SubHeading>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {channels.map((c) => (
          <ChannelCard key={c.title} channel={c} />
        ))}
      </ul>
    </section>
  )
}

export default function SupportPage() {
  return (
    <Container className="space-y-6 px-4 pt-4 pb-6">
      <PageHeader
        title="Support"
        highlight="Support"
        description="Email is the primary way to reach us. GitHub channels are optional, public, and require a GitHub account."
      ></PageHeader>

      <Group
        title="Email support (primary)"
        description="No GitHub account needed. Opens your email app with a prepared message to our support team."
        channels={emailChannels}
      />
      <Group
        title="GitHub (optional)"
        description="Prefer GitHub? Anyone can read these channels, so never include personal information."
        channels={githubChannels}
      />
    </Container>
  )
}
