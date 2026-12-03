"use client"

import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Edit02Icon } from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { ContributorProfile } from "@/types/contributor"
import type { ContributorProfileFormValues } from "@/validations/contributor"
import { updateContributorProfile } from "@/lib/contributors/contributor-actions"

import { ContributorProfileForm } from "./contributor-profile-form"

interface ContributorEditProfileTriggerProps {
  contributor: ContributorProfile
}

export function ContributorEditProfileTrigger({
  contributor,
}: ContributorEditProfileTriggerProps) {
  const [open, setOpen] = React.useState(false)

  async function saveProfile(values: ContributorProfileFormValues) {
    const result = await updateContributorProfile(contributor.id, values)

    if (result.ok) {
      return { ok: true as const, username: result.data.username }
    }

    return {
      ok: false as const,
      error: result.error,
      fieldErrors: result.fieldErrors
        ? Object.fromEntries(
            Object.entries(result.fieldErrors).flatMap(([name, messages]) =>
              messages?.[0] ? [[name, messages[0]]] : []
            )
          )
        : undefined,
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <HugeiconsIcon
          icon={Edit02Icon}
          size={18}
          color="currentColor"
          strokeWidth={2}
        />
        Edit Profile
      </Button>

      <DialogContent className="max-h-[80vh] scroll-fade-y scrollbar-thin overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit your contributor profile</DialogTitle>
          <DialogDescription>
            Update the details shown on your public contributor page.
          </DialogDescription>
        </DialogHeader>

        <ContributorProfileForm
          mode="settings"
          defaultValues={{
            type: contributor.type,
            bio: contributor.bio ?? "",
            institutionName: contributor.institutionName ?? "",
            institutionType: contributor.institutionType ?? "",
            department: contributor.department ?? "",
            program: contributor.program ?? "",
            designation: contributor.designation ?? "",
            socialLinks: contributor.socialLinks,
          }}
          onSave={saveProfile}
          onSuccess={() => setOpen(false)}
          cancelAction={
            <DialogClose
              render={
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              }
            />
          }
        />
      </DialogContent>
    </Dialog>
  )
}
