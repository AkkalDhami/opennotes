"use client"

import * as React from "react"
import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { useForm, useFieldArray, useWatch } from "react-hook-form"
import toast from "react-hot-toast"
import { zodResolver } from "@hookform/resolvers/zod"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01Icon,
  Delete02Icon,
  Edit02Icon,
  Facebook02Icon,
  GithubIcon,
  Globe02Icon,
  InstagramIcon,
  Linkedin02Icon,
  NewTwitterIcon,
  YoutubeIcon,
  UserIcon,
  UserGroupIcon,
  BriefcaseIcon,
  Building02Icon,
  SchoolIcon,
  UniversityIcon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldSet,
  FieldLegend,
} from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import {
  updateContributorProfileSchema,
  SOCIAL_PLATFORMS,
  SOCIAL_PLATFORM_OPTIONS,
  type SocialPlatform,
  type UpdateContributorProfileInput,
} from "@/validations/contributor"
import type { ContributorProfile } from "@/types/contributor"
import { updateContributorProfile } from "@/lib/contributors/contributor-actions"

interface ContributorEditProfileTriggerProps {
  contributor: ContributorProfile
}

const PLATFORM_ICON = {
  WEBSITE: Globe02Icon,
  GITHUB: GithubIcon,
  LINKEDIN: Linkedin02Icon,
  X: NewTwitterIcon,
  FACEBOOK: Facebook02Icon,
  INSTAGRAM: InstagramIcon,
  YOUTUBE: YoutubeIcon,
} satisfies Record<SocialPlatform, unknown>

const CONTRIBUTOR_TYPE_ICON = {
  STUDENT: UserIcon,
  TEACHER: UserGroupIcon,
  PROFESSIONAL: BriefcaseIcon,
  ORGANIZATION: Building02Icon,
  INDEPENDENT: UserIcon,
} as const

const INSTITUTION_TYPE_ICON = {
  SCHOOL: SchoolIcon,
  COLLEGE: Building02Icon,
  UNIVERSITY: UniversityIcon,
  OTHER: Building02Icon,
} as const

export function ContributorEditProfileTrigger({
  contributor,
}: ContributorEditProfileTriggerProps) {
  const [open, setOpen] = React.useState(false)

  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const form = useForm<UpdateContributorProfileInput>({
    resolver: zodResolver(updateContributorProfileSchema),
    defaultValues: {
      bio: contributor.bio ?? "",
      type: contributor.type,
      institutionName: contributor.institutionName ?? "",
      institutionType: contributor.institutionType ?? "",
      department: contributor.department ?? "",
      program: contributor.program ?? "",
      designation: contributor.designation ?? "",
      socialLinks: contributor.socialLinks ?? [],
    },
  })

  const isDirty = form.formState.isDirty

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "socialLinks",
  })

  const contributorType = useWatch({
    control: form.control,
    name: "type",
  })
  const institutionType = useWatch({
    control: form.control,
    name: "institutionType",
  })
  const socialLinkValues = useWatch({
    control: form.control,
    name: "socialLinks",
  })
  const usedPlatforms = socialLinkValues.map((link) => link.platform)
  const nextPlatform = SOCIAL_PLATFORMS.find(
    (platform) => !usedPlatforms.includes(platform)
  )

  function onSubmit(values: UpdateContributorProfileInput) {
    setServerError(null)
    startTransition(async () => {
      const result = await updateContributorProfile(contributor.id, values)

      if (!result.ok) {
        setServerError(result.error)
        if (result.fieldErrors) {
          for (const [name, messages] of Object.entries(result.fieldErrors)) {
            form.setError(name as keyof UpdateContributorProfileInput, {
              message: messages?.[0],
            })
          }
        }
        return
      }

      setOpen(false)
      router.refresh()
      toast.success("Profile updated")
    })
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
          <DialogTitle>Edit profile</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-5 sm:grid sm:grid-cols-2 sm:gap-4 sm:gap-y-5"
          noValidate
        >
          {/* Basic information */}
          <Field className="sm:col-span-2">
            <FieldLabel htmlFor="bio">Bio</FieldLabel>
            <Textarea id="bio" rows={3} {...form.register("bio")} />
            <FieldDescription>
              Tell students a little about yourself.
            </FieldDescription>
            <FieldError>{form.formState.errors.bio?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="type">Contributor type</FieldLabel>
            <Select
              value={contributorType}
              onValueChange={(value) =>
                form.setValue(
                  "type",
                  value as UpdateContributorProfileInput["type"],
                  {
                    shouldValidate: true,
                  }
                )
              }
            >
              <SelectTrigger id="type">
                <SelectValue placeholder="Select contributor type">
                  {contributorType && (
                    <span className="flex items-center gap-2">
                      <HugeiconsIcon
                        icon={CONTRIBUTOR_TYPE_ICON[contributorType]}
                        size={16}
                        color="currentColor"
                        strokeWidth={2}
                      />
                      {
                        {
                          STUDENT: "Student",
                          TEACHER: "Teacher",
                          PROFESSIONAL: "Professional",
                          ORGANIZATION: "Organization",
                          INDEPENDENT: "Independent Contributor",
                        }[contributorType]
                      }
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="STUDENT">
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon
                      icon={CONTRIBUTOR_TYPE_ICON.STUDENT}
                      size={16}
                      color="currentColor"
                      strokeWidth={2}
                    />
                    Student
                  </span>
                </SelectItem>
                <SelectItem value="TEACHER">
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon
                      icon={CONTRIBUTOR_TYPE_ICON.TEACHER}
                      size={16}
                      color="currentColor"
                      strokeWidth={2}
                    />
                    Teacher
                  </span>
                </SelectItem>
                <SelectItem value="PROFESSIONAL">
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon
                      icon={CONTRIBUTOR_TYPE_ICON.PROFESSIONAL}
                      size={16}
                      color="currentColor"
                      strokeWidth={2}
                    />
                    Professional
                  </span>
                </SelectItem>
                <SelectItem value="ORGANIZATION">
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon
                      icon={CONTRIBUTOR_TYPE_ICON.ORGANIZATION}
                      size={16}
                      color="currentColor"
                      strokeWidth={2}
                    />
                    Organization
                  </span>
                </SelectItem>
                <SelectItem value="INDEPENDENT">
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon
                      icon={CONTRIBUTOR_TYPE_ICON.INDEPENDENT}
                      size={16}
                      color="currentColor"
                      strokeWidth={2}
                    />
                    Independent Contributor
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
            <FieldError>{form.formState.errors.type?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="institutionName">Institution</FieldLabel>
            <Input id="institutionName" {...form.register("institutionName")} />
            <FieldError>
              {form.formState.errors.institutionName?.message}
            </FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="institutionType">Institution type</FieldLabel>
            <Select
              value={institutionType || undefined}
              onValueChange={(value) =>
                form.setValue(
                  "institutionType",
                  value as NonNullable<
                    UpdateContributorProfileInput["institutionType"]
                  >,
                  { shouldValidate: true }
                )
              }
            >
              <SelectTrigger id="institutionType">
                <SelectValue placeholder="Select institution type">
                  {institutionType && (
                    <span className="flex items-center gap-2">
                      <HugeiconsIcon
                        icon={INSTITUTION_TYPE_ICON[institutionType]}
                        size={16}
                        color="currentColor"
                        strokeWidth={2}
                      />
                      {
                        {
                          SCHOOL: "School",
                          COLLEGE: "College",
                          UNIVERSITY: "University",
                          OTHER: "Other",
                        }[institutionType]
                      }
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SCHOOL">
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon
                      icon={INSTITUTION_TYPE_ICON.SCHOOL}
                      size={16}
                      color="currentColor"
                      strokeWidth={2}
                    />
                    School
                  </span>
                </SelectItem>
                <SelectItem value="COLLEGE">
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon
                      icon={INSTITUTION_TYPE_ICON.COLLEGE}
                      size={16}
                      color="currentColor"
                      strokeWidth={2}
                    />
                    College
                  </span>
                </SelectItem>
                <SelectItem value="UNIVERSITY">
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon
                      icon={INSTITUTION_TYPE_ICON.UNIVERSITY}
                      size={16}
                      color="currentColor"
                      strokeWidth={2}
                    />
                    University
                  </span>
                </SelectItem>
                <SelectItem value="OTHER">
                  <span className="flex items-center gap-2">
                    <HugeiconsIcon
                      icon={INSTITUTION_TYPE_ICON.OTHER}
                      size={16}
                      color="currentColor"
                      strokeWidth={2}
                    />
                    Other
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
            <FieldError>
              {form.formState.errors.institutionType?.message}
            </FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="department">Department</FieldLabel>
            <Input id="department" {...form.register("department")} />
            <FieldError>{form.formState.errors.department?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="program">Program</FieldLabel>
            <Input id="program" {...form.register("program")} />
            <FieldError>{form.formState.errors.program?.message}</FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="designation">Designation</FieldLabel>
            <Input id="designation" {...form.register("designation")} />
            <FieldError>
              {form.formState.errors.designation?.message}
            </FieldError>
          </Field>

          <FieldSet className="gap-3 sm:col-span-2">
            <FieldLegend>Social links</FieldLegend>
            <FieldDescription>
              Optional. Only https links to the matching site are accepted.
            </FieldDescription>

            <div className="w-full space-y-3 pr-1">
              {fields.map((field, index) => {
                const platform = socialLinkValues[index]?.platform ?? "WEBSITE"
                const availablePlatforms = SOCIAL_PLATFORMS.filter(
                  (option) =>
                    option === platform || !usedPlatforms.includes(option)
                )

                return (
                  <div
                    key={field.id}
                    className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:items-start"
                  >
                    <Select
                      value={platform}
                      onValueChange={(value) =>
                        form.setValue(
                          `socialLinks.${index}.platform`,
                          value as SocialPlatform,
                          { shouldValidate: true, shouldDirty: true }
                        )
                      }
                    >
                      <SelectTrigger
                        className="w-full"
                        aria-label={`Social platform ${index + 1}`}
                      >
                        <SelectValue>
                          <span className="flex items-center gap-2">
                            <HugeiconsIcon
                              icon={PLATFORM_ICON[platform]}
                              size={16}
                              color="currentColor"
                              strokeWidth={2}
                            />
                            {SOCIAL_PLATFORM_OPTIONS[platform].label}
                          </span>
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {availablePlatforms.map((option) => (
                          <SelectItem key={option} value={option}>
                            <span className="flex items-center gap-2">
                              <HugeiconsIcon
                                icon={PLATFORM_ICON[option]}
                                size={16}
                                color="currentColor"
                                strokeWidth={2}
                              />
                              {SOCIAL_PLATFORM_OPTIONS[option].label}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <div className="min-w-0">
                      <Input
                        aria-label={`${SOCIAL_PLATFORM_OPTIONS[platform].label} link`}
                        placeholder={
                          SOCIAL_PLATFORM_OPTIONS[platform].placeholder
                        }
                        {...form.register(`socialLinks.${index}.url`)}
                      />
                      <FieldError>
                        {
                          form.formState.errors.socialLinks?.[index]?.url
                            ?.message
                        }
                      </FieldError>
                    </div>

                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      title={`Remove ${SOCIAL_PLATFORM_OPTIONS[platform].label} link`}
                      aria-label={`Remove ${SOCIAL_PLATFORM_OPTIONS[platform].label} link`}
                      onClick={() => remove(index)}
                      className="h-9 w-9"
                    >
                      <HugeiconsIcon
                        icon={Delete02Icon}
                        size={16}
                        color="currentColor"
                        strokeWidth={2}
                      />
                    </Button>
                  </div>
                )
              })}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              disabled={!nextPlatform}
              onClick={() =>
                nextPlatform && append({ platform: nextPlatform, url: "" })
              }
            >
              <HugeiconsIcon
                icon={Add01Icon}
                size={16}
                color="currentColor"
                strokeWidth={2}
              />
              Add social link
            </Button>
          </FieldSet>

          {serverError && (
            <p role="alert" className="text-sm text-destructive">
              {serverError}
            </p>
          )}

          <DialogFooter className="flex-end w-full">
            <DialogClose
              render={
                <Button type="button" variant={"outline"}>
                  Cancel
                </Button>
              }
            />
            <Button type="submit" disabled={isPending || !isDirty}>
              {isPending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
