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

import { ContributorProfileForm } from "./contributor-profile-form"

export function ContributorCreateProfileDialog({
  contributor,
}: {
  contributor: ContributorProfile
}) {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <HugeiconsIcon
          icon={Edit02Icon}
          size={18}
          color="currentColor"
          strokeWidth={2}
        />
        Create Profile
      </Button>

      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create your contributor profile</DialogTitle>
          <DialogDescription>
            Add the details you want to show on your public contributor page.
            You can update them later.
          </DialogDescription>
        </DialogHeader>

        <ContributorProfileForm
          mode="settings"
          allowPristineSubmit
          submitLabel="Create profile"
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
