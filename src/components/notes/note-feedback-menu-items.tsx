import { HugeiconsIcon } from "@hugeicons/react"
import { Flag02Icon, Mail01Icon } from "@hugeicons/core-free-icons"

import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { createEmailLinks, type NoteRef } from "@/lib/feedback-links"
import Link from "next/link"
import { Route } from "next"

export function NoteFeedbackMenuItems({
  note,
  supportEmail,
}: {
  note: NoteRef
  supportEmail: string
}) {
  const emailLinks = createEmailLinks(supportEmail)

  return (
    <>
      <DropdownMenuItem
        render={
          <Link href={emailLinks.reportNote(note) as Route}>
            <HugeiconsIcon icon={Flag02Icon} />
            Report this note
          </Link>
        }
      ></DropdownMenuItem>
      <DropdownMenuItem
        render={
          <Link href={emailLinks.copyright(note) as Route}>
            <HugeiconsIcon icon={Mail01Icon} />
            Copyright issue?
          </Link>
        }
      ></DropdownMenuItem>
    </>
  )
}
