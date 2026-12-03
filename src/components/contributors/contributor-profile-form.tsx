"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { Route } from "next"
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { HugeiconsIcon } from "@hugeicons/react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import {
  CONTRIBUTOR_TYPE_OPTIONS,
  SOCIAL_PLATFORMS,
  SOCIAL_PLATFORM_OPTIONS,
  contributorProfileSchema,
  type ContributorProfileFormValues,
  type SocialPlatform,
} from "@/validations/contributor"
import {
  saveContributorProfile,
  type SaveContributorProfileResult,
} from "@/lib/contributors/contributor-actions"

import {
  Add01Icon,
  BriefcaseIcon,
  Building02Icon,
  Delete02Icon,
  Facebook02Icon,
  GithubIcon,
  Globe02Icon,
  InstagramIcon,
  Linkedin02Icon,
  Loading03Icon,
  NewTwitterIcon,
  SchoolIcon,
  UniversityIcon,
  UserGroupIcon,
  UserIcon,
  YoutubeIcon,
} from "@hugeicons/core-free-icons"

const CONTRIBUTOR_TYPE_ICON = {
  STUDENT: UserIcon,
  TEACHER: UserGroupIcon,
  PROFESSIONAL: BriefcaseIcon,
  ORGANIZATION: Building02Icon,
  INDEPENDENT: UserIcon,
} satisfies Record<ContributorProfileFormValues["type"], unknown>

const INSTITUTION_TYPE_OPTIONS = [
  { value: "SCHOOL", label: "School", icon: SchoolIcon },
  { value: "COLLEGE", label: "College", icon: Building02Icon },
  { value: "UNIVERSITY", label: "University", icon: UniversityIcon },
  { value: "OTHER", label: "Other", icon: Building02Icon },
] as const

const PLATFORM_ICON = {
  WEBSITE: Globe02Icon,
  GITHUB: GithubIcon,
  LINKEDIN: Linkedin02Icon,
  X: NewTwitterIcon,
  FACEBOOK: Facebook02Icon,
  INSTAGRAM: InstagramIcon,
  YOUTUBE: YoutubeIcon,
} satisfies Record<SocialPlatform, unknown>

const EMPTY_VALUES: ContributorProfileFormValues = {
  type: "STUDENT",
  bio: "",
  institutionName: "",
  institutionType: "",
  department: "",
  program: "",
  designation: "",
  socialLinks: [],
}

const BIO_MAX = 500

interface ContributorProfileFormProps {
  /** "onboarding" redirects after saving; "settings" stays put and shows a saved message. */
  mode: "onboarding" | "settings"
  defaultValues?: Partial<ContributorProfileFormValues>
  /** Where to go after onboarding succeeds. */
  redirectTo?: Route
  /** Onboarding only: lets people finish later from the dashboard. */
  skipHref?: Route
  onSuccess?: () => void
  onSave?: (
    values: ContributorProfileFormValues
  ) => Promise<SaveContributorProfileResult>
  cancelAction?: React.ReactNode
  allowPristineSubmit?: boolean
  submitLabel?: string
}

export function ContributorProfileForm({
  mode,
  defaultValues,
  redirectTo = "/dashboard" as Route,
  skipHref = "/dashboard" as Route,
  onSuccess,
  onSave,
  cancelAction,
  allowPristineSubmit = false,
  submitLabel,
}: ContributorProfileFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = React.useTransition()
  const [serverError, setServerError] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState(false)

  const form = useForm<ContributorProfileFormValues>({
    resolver: zodResolver(contributorProfileSchema),
    defaultValues: { ...EMPTY_VALUES, ...defaultValues },
    mode: "onTouched",
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "socialLinks",
  })

  const type = useWatch({ control: form.control, name: "type" })
  const bio = useWatch({ control: form.control, name: "bio" })
  const socialLinkValues = useWatch({
    control: form.control,
    name: "socialLinks",
  })
  const bioLength = bio?.length ?? 0
  const usedPlatforms = socialLinkValues.map((link) => link.platform)
  const nextPlatform = SOCIAL_PLATFORMS.find((p) => !usedPlatforms.includes(p))

  const showProgram = type === "STUDENT"
  const showDesignation = type === "TEACHER" || type === "PROFESSIONAL"
  const showInstitution = type !== "INDEPENDENT"

  function onSubmit(values: ContributorProfileFormValues) {
    setServerError(null)
    setSaved(false)

    startTransition(async () => {
      const result = onSave
        ? await onSave(values)
        : await saveContributorProfile(values)

      if (!result.ok) {
        setServerError(result.error)
        for (const [path, message] of Object.entries(
          result.fieldErrors ?? {}
        )) {
          form.setError(path as never, { message })
        }
        return
      }

      if (mode === "onboarding") {
        router.push(redirectTo)
        return
      }

      form.reset(values) // clears the dirty state so Save disables again
      setSaved(true)
      router.refresh()
      onSuccess?.()
    })
  }

  const submitDisabled =
    isPending ||
    (mode === "settings" && !allowPristineSubmit && !form.formState.isDirty)

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="flex w-full max-w-3xl flex-col gap-10"
    >
      {/* About you */}
      <FieldSet>
        <FieldLegend>About you</FieldLegend>
        <FieldGroup>
          <Controller
            name="type"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="type">I contribute as</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="type"
                    aria-invalid={fieldState.invalid}
                    className="w-full sm:w-72"
                  >
                    <SelectValue placeholder="Choose one">
                      <span className="flex items-center gap-2">
                        <HugeiconsIcon
                          icon={CONTRIBUTOR_TYPE_ICON[field.value]}
                          size={16}
                          color="currentColor"
                          strokeWidth={2}
                        />
                        {
                          CONTRIBUTOR_TYPE_OPTIONS.find(
                            (option) => option.value === field.value
                          )?.label
                        }
                      </span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {CONTRIBUTOR_TYPE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center gap-2">
                          <HugeiconsIcon
                            icon={CONTRIBUTOR_TYPE_ICON[option.value]}
                            size={16}
                            color="currentColor"
                            strokeWidth={2}
                          />
                          {option.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription>
                  Shown next to your name on your public profile.
                </FieldDescription>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="bio"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="bio">Bio</FieldLabel>
                <Textarea
                  {...field}
                  id="bio"
                  rows={4}
                  maxLength={BIO_MAX}
                  aria-invalid={fieldState.invalid}
                  className="resize-none"
                  placeholder="Sharing computer science notes with students everywhere."
                />
                <FieldDescription>
                  Tell students a little about yourself.{" "}
                  <span className="tabular-nums">
                    {bioLength}/{BIO_MAX}
                  </span>
                </FieldDescription>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </FieldGroup>
      </FieldSet>

      {(showInstitution || showDesignation) && (
        <FieldSet>
          <FieldLegend>
            {type === "STUDENT" ? "Where you study" : "Where you work or teach"}
          </FieldLegend>
          <FieldGroup>
            {showInstitution && (
              <div className="grid gap-6 sm:grid-cols-2">
                <TextField
                  form={form}
                  name="institutionName"
                  label="Institution"
                  placeholder="Tribhuvan University"
                />
                <Controller
                  name="institutionType"
                  control={form.control}
                  render={({ field, fieldState }) => {
                    const selectedOption = INSTITUTION_TYPE_OPTIONS.find(
                      (option) => option.value === field.value
                    )

                    return (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="institutionType">
                          Institution type
                        </FieldLabel>
                        <Select
                          value={field.value || undefined}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger
                            id="institutionType"
                            aria-invalid={fieldState.invalid}
                          >
                            <SelectValue placeholder="Select institution type">
                              {selectedOption && (
                                <span className="flex items-center gap-2">
                                  <HugeiconsIcon
                                    icon={selectedOption.icon}
                                    size={16}
                                    color="currentColor"
                                    strokeWidth={2}
                                  />
                                  {selectedOption.label}
                                </span>
                              )}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {INSTITUTION_TYPE_OPTIONS.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
                                <span className="flex items-center gap-2">
                                  <HugeiconsIcon
                                    icon={option.icon}
                                    size={16}
                                    color="currentColor"
                                    strokeWidth={2}
                                  />
                                  {option.label}
                                </span>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )
                  }}
                />
              </div>
            )}
            <div className="grid gap-6 sm:grid-cols-2">
              {showInstitution && (
                <TextField
                  form={form}
                  name="department"
                  label="Department"
                  placeholder="Computer Science and IT"
                />
              )}
              {showProgram && (
                <TextField
                  form={form}
                  name="program"
                  label="Program"
                  placeholder="BSc CSIT"
                />
              )}
              {showDesignation && (
                <TextField
                  form={form}
                  name="designation"
                  label="Designation"
                  placeholder="Lecturer"
                />
              )}
            </div>
          </FieldGroup>
        </FieldSet>
      )}

      <FieldSet>
        <FieldLegend>Social links</FieldLegend>
        <FieldDescription>
          Optional. Only https links to the matching site are accepted.
        </FieldDescription>

        <FieldGroup className="gap-3">
          {fields.map((item, index) => {
            const platform = socialLinkValues[index]?.platform ?? "WEBSITE"
            return (
              <div
                key={item.id}
                className="grid gap-3 sm:grid-cols-[11rem_minmax(0,1fr)_auto] sm:items-start"
              >
                <Controller
                  name={`socialLinks.${index}.platform`}
                  control={form.control}
                  render={({ field }) => (
                    <Field>
                      <FieldLabel
                        htmlFor={`social-platform-${index}`}
                        className="sr-only"
                      >
                        Platform
                      </FieldLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger
                          id={`social-platform-${index}`}
                          className="w-full"
                        >
                          <SelectValue>
                            <span className="flex items-center gap-2">
                              <HugeiconsIcon
                                icon={PLATFORM_ICON[field.value]}
                                size={16}
                                color="currentColor"
                                strokeWidth={2}
                              />
                              {SOCIAL_PLATFORM_OPTIONS[field.value].label}
                            </span>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {SOCIAL_PLATFORMS.filter(
                            (p) =>
                              p === field.value || !usedPlatforms.includes(p)
                          ).map((p) => (
                            <SelectItem key={p} value={p}>
                              <span className="flex items-center gap-2">
                                <HugeiconsIcon
                                  icon={PLATFORM_ICON[p]}
                                  size={16}
                                  color="currentColor"
                                  strokeWidth={2}
                                />
                                {SOCIAL_PLATFORM_OPTIONS[p].label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                />

                <Controller
                  name={`socialLinks.${index}.url`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor={`social-url-${index}`}
                        className="sr-only"
                      >
                        {SOCIAL_PLATFORM_OPTIONS[platform].label} link
                      </FieldLabel>
                      <Input
                        {...field}
                        id={`social-url-${index}`}
                        inputMode="url"
                        autoComplete="off"
                        aria-invalid={fieldState.invalid}
                        placeholder={
                          SOCIAL_PLATFORM_OPTIONS[platform].placeholder
                        }
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Button
                  type="button"
                  variant="destructive"
                  size="icon-sm"
                  aria-label={`Remove ${SOCIAL_PLATFORM_OPTIONS[platform].label} link`}
                  onClick={() => remove(index)}
                >
                  <HugeiconsIcon
                    icon={Delete02Icon}
                    size={18}
                    color="currentColor"
                    strokeWidth={2}
                  />
                </Button>
              </div>
            )
          })}

          {form.formState.errors.socialLinks?.root?.message && (
            <FieldError>
              {form.formState.errors.socialLinks.root.message}
            </FieldError>
          )}
          {form.formState.errors.socialLinks?.message && (
            <FieldError>{form.formState.errors.socialLinks.message}</FieldError>
          )}

          <Button
            type="button"
            variant="outline"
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
            Add a link
          </Button>
        </FieldGroup>
      </FieldSet>

      <div className="flex flex-col gap-4">
        {serverError && (
          <p role="alert" className="text-sm text-destructive">
            {serverError}
          </p>
        )}
        {saved && (
          <p role="status" className="text-sm text-muted-foreground">
            Profile saved.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {cancelAction}
          <Button type="submit" size="lg" disabled={submitDisabled}>
            {isPending && (
              <HugeiconsIcon
                icon={Loading03Icon}
                size={16}
                color="currentColor"
                strokeWidth={2}
                className="animate-spin motion-reduce:animate-none"
              />
            )}
            {submitLabel ??
              (mode === "onboarding" ? "Save and continue" : "Save changes")}
          </Button>

          {mode === "onboarding" && (
            <Link
              href={skipHref}
              className={cn(buttonVariants({ variant: "ghost", size: "lg" }))}
            >
              Skip for now
            </Link>
          )}
        </div>
      </div>
    </form>
  )
}

function TextField({
  form,
  name,
  label,
  placeholder,
}: {
  form: ReturnType<typeof useForm<ContributorProfileFormValues>>
  name: "institutionName" | "department" | "program" | "designation"
  label: string
  placeholder: string
}) {
  return (
    <Controller
      name={name}
      control={form.control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Input
            {...field}
            id={name}
            aria-invalid={fieldState.invalid}
            placeholder={placeholder}
          />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  )
}
