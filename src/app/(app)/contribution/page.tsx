import { Suspense } from "react"
import { ContributionForm } from "@/components/contributions/contribution-form"
import { SectionHeader } from "@/components/shared/section-header"
import { Container } from "@/components/ui/container"
import { ArrowUpRight01Icon, Idea01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth/get-current-user"

const PDF_TOOLS = [
  {
    label: "Compress PDF",
    href: "https://www.ilovepdf.com/compress_pdf",
  },
  {
    label: "Merge PDF",
    href: "https://www.ilovepdf.com/merge_pdf",
  },
  {
    label: "Split PDF",
    href: "https://www.ilovepdf.com/split_pdf",
  },
  {
    label: "Edit PDF",
    href: "https://www.ilovepdf.com/edit-pdf",
  },
  {
    label: "Word to PDF",
    href: "https://www.ilovepdf.com/word_to_pdf",
  },
  {
    label: "PowerPoint to PDF",
    href: "https://www.ilovepdf.com/powerpoint_to_pdf",
  },
  {
    label: "Excel to PDF",
    href: "https://www.ilovepdf.com/excel_to_pdf",
  },
  {
    label: "JPG to PDF",
    href: "https://www.ilovepdf.com/jpg_to_pdf",
  },
] as const

export default function page() {
  return (
    <Container className="space-y-6 px-4 pt-4 pb-6">
      <div className="space-y-2">
        <SectionHeader
          headingId="share-notes"
          title="Share your notes"
          highlight="notes"
          description="Help other students learn by sharing your study materials. Upload your
          notes and contribute to the community."
          viewAllHref="#"
        />
      </div>

      <ContributionHeader />

      <Suspense fallback={null}>
        <AuthorizedContributionForm />
      </Suspense>
    </Container>
  )
}

async function AuthorizedContributionForm() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/signin?next=/contribution")
  }

  return <ContributionForm />
}

export function ContributionHeader() {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 rounded-xl border border-primary/20 bg-primary/6 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-foreground">
            <HugeiconsIcon
              icon={Idea01Icon}
              size={18}
              color="currentColor"
              strokeWidth={2}
              className="size-4"
            />
          </div>
          <div className="space-y-0">
            <h2 className="text-sm font-medium">Contribution Guidelines</h2>
            <p className="text-muted-foreground">
              Upload clear, readable PDFs with accurate metadata that you have
              the right to share.
            </p>
          </div>
        </div>
        <Link
          href="/guidelines"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-foreground underline underline-offset-4 hover:text-foreground"
        >
          Read full guidelines
        </Link>
      </div>

      <div className="space-y-2">
        <p className="text-muted-foreground">
          Need to prepare your PDF before uploading?
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {PDF_TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              {tool.label}
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={14}
                color="currentColor"
                strokeWidth={2}
              />
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
