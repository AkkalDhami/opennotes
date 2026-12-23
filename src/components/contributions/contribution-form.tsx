"use client"

import type { Route } from "next"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Controller, Resolver, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import toast from "react-hot-toast"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { VoiceInput } from "@/components/ui/voice-input"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"

import {
  PdfUpload,
  PdfUploadStatus,
} from "@/components/contributions/pdf-upload"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"

import {
  contributionFormSchema,
  ContributionFieldsSchema,
  ContributionFormValues,
} from "@/validations/contribution"
import {
  COURSE_LEVELS,
  EDUCATIONAL_LEVELS,
  GRADES,
  NOTE_DESCRIPTION_MAX_LENGTH,
  NOTES_CATEGORIES,
  SUBJECTS,
} from "@/constants/notes.constants"
import { handleConfetti } from "@/components/ui/confetti"
import { NoteSourceType, NoteStatus } from "@/db"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import { APP_NAME } from "@/constants/app.constants"
import { Spinner } from "@/components/ui/spinner"
import { usePdfProcessing } from "@/hooks/use-pdf-processing"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight03Icon } from "@hugeicons/core-free-icons"

interface FormComboboxOption {
  id: string
  name: string
}

function FormCombobox({
  id,
  options,
  value,
  onChange,
  disabled = false,
  placeholder = "Select an option...",
  searchPlaceholder = "Search...",
  emptyMessage = "No option found.",
  ariaInvalid,
}: {
  id?: string
  options: FormComboboxOption[]
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  ariaInvalid?: boolean
}) {
  const selectedItem = options.find((o) => o.id === value) ?? null

  return (
    <Combobox
      items={options}
      value={selectedItem}
      onValueChange={(item: FormComboboxOption | null) =>
        onChange(item ? item.id : "")
      }
      isItemEqualToValue={(
        a: FormComboboxOption | null,
        b: FormComboboxOption | null
      ) => a?.id === b?.id}
      itemToStringLabel={(item: FormComboboxOption) => item.name}
      itemToStringValue={(item: FormComboboxOption) => item.id}
      disabled={disabled}
    >
      <ComboboxTrigger
        id={id}
        disabled={disabled}
        aria-invalid={ariaInvalid}
        className="flex h-9 w-full items-center justify-between gap-1.5 rounded-md border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:hover:bg-input/50"
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-left",
            !selectedItem && "text-muted-foreground"
          )}
        >
          {selectedItem ? selectedItem.name : placeholder}
        </span>
      </ComboboxTrigger>

      <ComboboxContent
        className="w-(--anchor-width) min-w-(--anchor-width)"
        align="start"
        sideOffset={4}
      >
        <ComboboxInput
          placeholder={searchPlaceholder}
          showTrigger={false}
          showSearchIcon={true}
        />
        <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
        <ComboboxList>
          {(item: FormComboboxOption) => (
            <ComboboxItem key={item.id} value={item}>
              {item.name}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

interface ApiResponse {
  success: boolean
  message: string
  data?: {
    id: string
    status: string
    pageCount?: number | null
  }
}

interface ImageKitUploadAuth {
  token: string
  expire: number
  signature: string
  publicKey: string
  folder: string
  fileName: string
}

interface INoteSourceOptions {
  value: NoteSourceType
  label: string
  description: string
}

const NOTE_SOURCE_OPTIONS: INoteSourceOptions[] = [
  {
    value: "ORIGINAL",
    label: "I created this note",
    description: "This is my own work and I have the right to share it.",
  },
  {
    value: "PERMISSION_GRANTED",
    label: "I have permission to share it",
    description: "The original creator has given me permission to publish it.",
  },
  {
    value: "OPEN_LICENSE",
    label: "It has an open license",
    description:
      "The material is licensed for sharing, such as under Creative Commons.",
  },
  {
    value: "PUBLIC_DOMAIN",
    label: "It is public domain",
    description:
      "The material is free to use and share because it is in the public domain.",
  },
] as const

type ContributionFormInitialValues = Omit<ContributionFormValues, "file">

interface ContributionFormProps {
  contributionId?: string
  initialValues?: ContributionFormInitialValues
  initialStatus?: NoteStatus
  adminEdit?: boolean
  returnTo?: Route
}

export function ContributionForm({
  contributionId,
  initialValues,
  initialStatus,
  adminEdit = false,
  returnTo,
}: ContributionFormProps) {
  const router = useRouter()
  const isEditing = Boolean(contributionId && initialValues)
  const [uploadStatus, setUploadStatus] = useState<PdfUploadStatus>("idle")
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState<string | undefined>()
  const [duplicateNoteUrl, setDuplicateNoteUrl] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSavingDraft, setIsSavingDraft] = useState(false)
  const [submittedNoteId, setSubmittedNoteId] = useState<string | null>(null)
  const [lastSubmittedIsDraft, setLastSubmittedIsDraft] = useState(false)

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _setSubmittedNoteId = setSubmittedNoteId
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _setLastSubmittedIsDraft = setLastSubmittedIsDraft

  const { status: processingStatus, isPolling } = usePdfProcessing(
    submittedNoteId,
    !isEditing && submittedNoteId !== null
  )

  const form = useForm<ContributionFormValues>({
    resolver: zodResolver(
      isEditing ? ContributionFieldsSchema : contributionFormSchema
    ) as unknown as Resolver<ContributionFormValues>,
    defaultValues: {
      title: "",
      description: "",
      subject: "",
      category: "",
      educationLevel: "",
      grade: "",
      topic: "",
      course: "",
      academicYear: "",

      sourceType: "ORIGINAL",
      originalAuthor: "",
      sourceUrl: "",
      shareConfirmation: false,

      file: undefined as unknown as File,
      tags: "",
      ...initialValues,
    },
  })

  const descriptionValue = useWatch({
    control: form.control,
    name: "description",
  })
  const fileValue = useWatch({
    control: form.control,
    name: "file",
  })
  const educationLevel = useWatch({
    control: form.control,
    name: "educationLevel",
  })
  const sourceType = useWatch({
    control: form.control,
    name: "sourceType",
  })

  const {
    formState: { isDirty },
  } = form

  const handleFileSelect = (file: File | null) => {
    setUploadError(undefined)
    setUploadStatus("idle")
    setDuplicateNoteUrl(null)
    form.setValue("file", file as unknown as File, {
      shouldValidate: true,
      shouldDirty: true,
    })
  }

  const filteredPrograms = COURSE_LEVELS.filter(
    (program) => program.level === educationLevel
  )

  const gradeOptions = GRADES.filter(
    (grade) => grade.level === educationLevel || ""
  )

  const requiresSourceDetails = sourceType !== "ORIGINAL"

  const onSubmit = async (values: ContributionFormValues, isDraft: boolean) => {
    if (isSubmitting) return // guard against double submission
    setIsSubmitting(true)
    setDuplicateNoteUrl(null)
    if (!isEditing) {
      setUploadStatus("uploading")
    }
    setUploadProgress(0)
    setUploadError(undefined)

    try {
      const formData = new FormData()
      formData.append("title", values.title)
      formData.append("description", values.description ?? "")
      formData.append("subject", values.subject)
      formData.append("category", values.category ?? "")
      formData.append("educationLevel", values.educationLevel ?? "")
      formData.append("course", values.course)
      formData.append("grade", values.grade ?? "")
      formData.append("topic", values.topic ?? "")
      formData.append("sourceType", values.sourceType)
      formData.append("originalAuthor", values.originalAuthor ?? "")
      formData.append("sourceUrl", values.sourceUrl ?? "")
      formData.append("academicYear", values.academicYear ?? "")
      if (!isEditing) {
        const fileId = await uploadPdfDirectly(
          values.file,
          values.title,
          setUploadProgress
        )
        formData.append("fileId", fileId)
      }
      formData.append("tags", values.tags ?? "")
      if (isEditing) {
        formData.append("editMode", adminEdit ? "admin" : "contributor")
      }
      if (isDraft) {
        formData.append("status", "DRAFT")
      }

      if (values.shareConfirmation) {
        formData.append("shareConfirmation", "true")
      }

      const result = await submitWithProgress(formData, setUploadProgress, {
        method: isEditing ? "PATCH" : "POST",
        url: isEditing
          ? `/api/notes/${contributionId}/contribution`
          : "/api/notes",
      })
      if (!result.success) {
        setUploadStatus("error")
        setUploadError(result.message)

        // Show error toast for immediate feedback
        toast.error(result.message)

        // Check for duplicate file error and store URL for inline display
        const duplicateMatch = result.message.match(
          /You can view the existing note at (\/notes\/[\w-]+)/
        )
        if (duplicateMatch) {
          setDuplicateNoteUrl(duplicateMatch[1])
        }
        return
      }

      setUploadStatus("idle")
      const successMessage = isDraft
        ? "Your draft has been saved."
        : isEditing
          ? adminEdit
            ? "Note updated successfully."
            : "Your note has been updated and submitted for review."
          : "Your note has been submitted for review."
      const pageCountMessage =
        !isEditing && result.data?.pageCount != null
          ? ` (${result.data.pageCount} ${result.data.pageCount === 1 ? "page" : "pages"})`
          : ""
      toast.success(`${successMessage}${pageCountMessage}`)
      if (!isEditing) {
        if (!isDraft) {
          handleConfetti()
        }
      }
      form.reset()
      router.push(
        isEditing
          ? adminEdit
            ? "/admin/notes"
            : "/profile/notes"
          : isDraft
            ? "/profile/notes"
            : (returnTo ?? "/")
      )
    } catch (error) {
      console.error("[ContributionForm] submission failed:", error)
      setUploadStatus("error")
      setUploadError("Unable to submit your note. Please try again.")
      toast.error(
        (error as Error).message ||
          "Unable to submit your note. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={form.handleSubmit((values, event) => {
        const submitter = (event?.nativeEvent as SubmitEvent | undefined)
          ?.submitter as HTMLButtonElement | null

        return onSubmit(values, submitter?.dataset.intent === "draft")
      })}
      className="space-y-4"
      noValidate
    >
      {!isEditing ? (
        <Card className="bg-background">
          <CardHeader>
            <CardTitle className="text-lg">
              Upload your PDF <span className="text-destructive">*</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Controller
              name="file"
              control={form.control}
              render={({ fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <PdfUpload
                    file={fileValue ?? null}
                    onFileSelect={handleFileSelect}
                    status={uploadStatus}
                    progress={uploadProgress}
                    errorMessage={uploadError}
                    disabled={isSubmitting}
                  />

                  <FieldDescription>
                    Every submission is reviewed before being published.
                  </FieldDescription>

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </CardContent>
        </Card>
      ) : null}

      {submittedNoteId && !isEditing && (
        <Card className="border-primary/30 bg-background">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="size-4 rounded-full border border-primary/30 bg-primary/10" />
              Processing your PDF
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                {processingStatus?.processingStatus === "PROCESSING" ? (
                  <div className="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                ) : processingStatus?.processingStatus === "READY" ? (
                  <span className="text-green-600">✓</span>
                ) : (
                  <span className="text-red-600">✗</span>
                )}
              </div>
              <div>
                <p className="font-medium">
                  {processingStatus?.processingStatus === "PROCESSING"
                    ? "Extracting pages and metadata..."
                    : processingStatus?.processingStatus === "READY"
                      ? `Ready — ${processingStatus.pageCount} pages`
                      : "Processing failed. Please try again."}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isPolling ? "This may take a few seconds..." : ""}
                </p>
              </div>
            </div>
            {processingStatus?.processingStatus === "READY" &&
              !lastSubmittedIsDraft && (
                <p className="text-sm text-green-600">
                  Your note is ready and submitted for review.
                </p>
              )}
            {processingStatus?.processingStatus === "FAILED" && (
              <p className="text-sm text-red-600">
                Processing failed. You can try submitting again or contact
                support.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="bg-background">
        <CardHeader>
          <CardTitle className="text-lg">Note Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="note-title">
                    Title <span className="text-destructive">*</span>
                  </FieldLabel>

                  <VoiceInput
                    {...field}
                    id="note-title"
                    placeholder="Physics Chapter 3 — Electromagnetic Induction"
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid}
                    label="Title"
                    value={field.value ?? ""}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="subject"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="subject">
                    Subject <span className="text-destructive">*</span>
                  </FieldLabel>

                  <FormCombobox
                    id="subject"
                    options={SUBJECTS}
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isSubmitting}
                    placeholder="Select subject"
                    searchPlaceholder="Search subjects..."
                    emptyMessage="No subject found."
                    ariaInvalid={fieldState.invalid}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="category"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    Category <span className="text-destructive">*</span>
                  </FieldLabel>

                  <FormCombobox
                    options={NOTES_CATEGORIES}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    disabled={isSubmitting}
                    placeholder="Select category"
                    searchPlaceholder="Search categories..."
                    emptyMessage="No category found."
                    ariaInvalid={fieldState.invalid}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Controller
            name="description"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="note-description">Description</FieldLabel>

                <VoiceInput
                  {...field}
                  type="textarea"
                  id="note-description"
                  placeholder="Briefly describe what these notes cover..."
                  disabled={isSubmitting}
                  rows={4}
                  aria-invalid={fieldState.invalid}
                  className="resize-none"
                  label="Description"
                  value={field.value ?? ""}
                />

                <div className="flex items-center justify-between">
                  {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} />
                  ) : (
                    <span />
                  )}

                  <span className="text-xs text-muted-foreground">
                    {descriptionValue?.length} / {NOTE_DESCRIPTION_MAX_LENGTH}
                  </span>
                </div>
              </Field>
            )}
          />

          <div className="grid gap-6 sm:grid-cols-4">
            <Controller
              name="educationLevel"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    Education Level <span className="text-destructive">*</span>
                  </FieldLabel>

                  <FormCombobox
                    options={EDUCATIONAL_LEVELS}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    disabled={isSubmitting}
                    placeholder="Select education level"
                    searchPlaceholder="Search education level..."
                    emptyMessage="No education level found."
                    ariaInvalid={fieldState.invalid}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="course"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    Course/Program <span className="text-destructive">*</span>
                  </FieldLabel>

                  <FormCombobox
                    options={filteredPrograms}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    disabled={isSubmitting}
                    placeholder="Select course/program"
                    searchPlaceholder="Search course/program..."
                    emptyMessage="No course/program found."
                    ariaInvalid={fieldState.invalid}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="grade"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>
                    Grade <span className="text-destructive">*</span>
                  </FieldLabel>

                  <FormCombobox
                    options={gradeOptions}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    disabled={isSubmitting}
                    placeholder="Select grade or year"
                    searchPlaceholder="Search grade..."
                    emptyMessage="No grade found."
                    ariaInvalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="topic"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Topic</FieldLabel>

                  <VoiceInput
                    {...field}
                    placeholder="e.g. Electromagnetic Induction"
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid}
                    label="Topic"
                    value={field.value ?? ""}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            <Controller
              name="academicYear"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="">
                  <FieldLabel>Academic Year</FieldLabel>

                  <VoiceInput
                    {...field}
                    placeholder="eg. 2083-2084"
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid}
                    label="Academic Year"
                    value={field.value ?? ""}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="tags"

              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="sm:col-span-2"
                >
                  <FieldLabel>Tags(Comma separated)</FieldLabel>

                  <VoiceInput
                    {...field}
                    placeholder="eg. electromagnetic induction, physics, electromagnetism"
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid}
                    label="Tags"
                    value={field.value ?? ""}
                  />

                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-background">
        <CardHeader>
          <CardTitle className="text-lg">Sharing & Attribution</CardTitle>

          <CardDescription>
            Tell us where this note came from. This helps us respect the
            original creator&apos;s work and rights.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <Controller
            name="sourceType"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel className="text-base">
                  How can you share this note?
                  <span className="text-destructive">*</span>
                </FieldLabel>

                <div className="grid gap-3 md:grid-cols-2">
                  {NOTE_SOURCE_OPTIONS.map((option) => {
                    const selected = field.value === option.value

                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => {
                          field.onChange(option.value)

                          if (option.value === "ORIGINAL") {
                            form.setValue("originalAuthor", "")
                            form.setValue("sourceUrl", "")
                          }
                        }}
                        className={cn(
                          "rounded-lg border p-4 text-left transition-colors",
                          "hover:bg-muted/50",
                          selected &&
                            "border-primary bg-primary/5 ring-1 ring-primary",
                          isSubmitting && "cursor-not-allowed opacity-50"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={cn(
                              "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                              selected && "border-primary bg-primary"
                            )}
                          >
                            {selected && (
                              <div className="size-1.5 rounded-full bg-primary-foreground" />
                            )}
                          </div>

                          <div className="space-y-1">
                            <p className="font-medium">{option.label}</p>

                            <p className="text-sm text-muted-foreground">
                              {option.description}
                            </p>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          {/* Original Author + Source URL */}
          {requiresSourceDetails && (
            <div className="grid gap-6 sm:grid-cols-2">
              <Controller
                name="originalAuthor"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="original-author">
                      Original Author
                      {sourceType !== "PUBLIC_DOMAIN" && (
                        <span className="text-destructive">*</span>
                      )}
                    </FieldLabel>

                    <VoiceInput
                      {...field}
                      id="original-author"
                      placeholder="e.g. John Doe"
                      disabled={isSubmitting}
                      aria-invalid={fieldState.invalid}
                      label="Original Author"
                      value={field.value ?? ""}
                    />

                    <FieldDescription>
                      Who originally created this note?
                    </FieldDescription>

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="sourceUrl"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="source-url">
                      Source URL
                      {(sourceType === "OPEN_LICENSE" ||
                        sourceType === "PUBLIC_DOMAIN") && (
                        <span className="text-destructive">*</span>
                      )}
                    </FieldLabel>

                    <VoiceInput
                      {...field}
                      id="source-url"
                      type="url"
                      placeholder="https://example.com/..."
                      disabled={isSubmitting}
                      aria-invalid={fieldState.invalid}
                      label="Source URL"
                      value={field.value ?? ""}
                    />

                    <FieldDescription>
                      Where did you find this material?
                    </FieldDescription>

                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          )}

          <Controller
            name="shareConfirmation"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="rounded-lg border bg-muted/30 p-4"
              >
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="share-confirmation"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isSubmitting}
                    aria-invalid={fieldState.invalid}
                    className={"mt-1"}
                  />

                  <div className="space-y-1">
                    <FieldLabel
                      htmlFor="share-confirmation"
                      className="cursor-pointer leading-5"
                    >
                      I confirm that I have the right to share this material
                      publicly on {APP_NAME}.
                    </FieldLabel>

                    <FieldDescription>
                      I understand that I should only upload material I created,
                      have permission to share, or that is legally available for
                      public sharing.
                    </FieldDescription>
                  </div>
                </div>

                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </CardContent>
      </Card>

      {duplicateNoteUrl && (
        <div className="animate-in rounded-lg border border-destructive/20 bg-destructive/10 p-4 duration-200 slide-in-from-top-2">
          <div className="flex items-center gap-2 text-destructive">
            <span className="font-medium">
              This PDF has already been submitted.
            </span>
            <Link
              href={duplicateNoteUrl as Route}
              className="flex items-center gap-2 font-medium text-destructive underline underline-offset-2"
              target="_blank"
              rel="noopener noreferrer"
            >
              View existing note{" "}
              <HugeiconsIcon
                icon={ArrowUpRight03Icon}
                size={24}
                color="currentColor"
                strokeWidth={1.5}
                className="size-4"
              />
            </Link>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={() =>
            router.push(
              isEditing
                ? adminEdit
                  ? "/admin/notes"
                  : "/profile/contributions"
                : (returnTo ?? "/")
            )
          }
        >
          Cancel
        </Button>
        {!adminEdit && (
          <Button
            type="submit"
            variant="outline"
            disabled={isSubmitting || !form.formState.isValid || !isDirty}
            onClick={() => {
              setIsSavingDraft(true)
            }}
            data-intent="draft"
          >
            {isSubmitting && isSavingDraft ? (
              <>
                <Spinner />
                Saving draft...
              </>
            ) : (
              "Save Draft"
            )}
          </Button>
        )}
        <Button
          type="submit"
          disabled={
            isSubmitting || !form.formState.isValid || (!isDirty && !isEditing)
          }
          onClick={() => {
            setIsSavingDraft(false)
          }}
        >
          {isSubmitting ? (
            isEditing ? (
              <>
                <Spinner />
                Updating...
              </>
            ) : (
              <>
                <Spinner />
                Submitting...
              </>
            )
          ) : isEditing ? (
            adminEdit ? (
              "Update Note"
            ) : initialStatus === "DRAFT" ? (
              "Submit for Review"
            ) : (
              "Update & Resubmit"
            )
          ) : (
            "Submit Note"
          )}
        </Button>
      </div>
    </form>
  )
}

function submitWithProgress(
  formData: FormData,
  onProgress: (percent: number) => void,
  request: { method: "PATCH" | "POST"; url: string }
): Promise<ApiResponse> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest()
    xhr.open(request.method, request.url)

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      // console.log("STATUS:", xhr.status)
      // console.log("STATUS TEXT:", xhr.statusText)
      // console.log("CONTENT TYPE:", xhr.getResponseHeader("content-type"))
      // console.log("RESPONSE:", JSON.stringify(xhr.responseText))

      if (!xhr.responseText) {
        resolve({
          success: false,
          message: `Empty response from server. HTTP ${xhr.status}`,
        })
        return
      }

      try {
        const json = JSON.parse(xhr.responseText) as ApiResponse
        resolve(json)
      } catch (error) {
        console.error("JSON parse failed:", error)
        resolve({
          success: false,
          message:
            xhr.status === 413
              ? "The request exceeded the server's size limit. Try a smaller PDF."
              : `Invalid JSON response from server. HTTP ${xhr.status}`,
        })
      }
    }

    xhr.onerror = () =>
      resolve({
        success: false,
        message: "Network error while submitting.",
      })
    xhr.send(formData)
  })
}

async function uploadPdfDirectly(
  file: File,
  title: string,
  onProgress: (percent: number) => void
): Promise<string> {
  const authResponse = await fetch("/api/notes/upload-auth", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  })
  const authPayload = (await authResponse.json().catch(() => null)) as
    (Partial<ImageKitUploadAuth> & { message?: string }) | null

  if (!authResponse.ok) {
    throw new Error(
      authPayload?.message ?? "Unable to prepare a secure PDF upload."
    )
  }

  if (
    !authPayload?.token ||
    !authPayload.expire ||
    !authPayload.signature ||
    !authPayload.publicKey ||
    !authPayload.folder ||
    !authPayload.fileName
  ) {
    throw new Error("Unable to prepare a secure PDF upload.")
  }

  const uploadData = new FormData()
  uploadData.append("file", file)
  uploadData.append("fileName", authPayload.fileName)
  uploadData.append("folder", authPayload.folder)
  uploadData.append("token", authPayload.token)
  uploadData.append("expire", String(authPayload.expire))
  uploadData.append("signature", authPayload.signature)
  uploadData.append("publicKey", authPayload.publicKey)
  uploadData.append("useUniqueFileName", "false")

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", "https://upload.imagekit.io/api/v1/files/upload")

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      let payload: { fileId?: string; message?: string } | null

      try {
        payload = JSON.parse(xhr.responseText || "null") as {
          fileId?: string
          message?: string
        } | null
      } catch {
        reject(
          new Error(
            xhr.status === 413
              ? "This PDF exceeds the storage provider's upload limit."
              : "The storage service returned an invalid response."
          )
        )
        return
      }

      if (xhr.status < 200 || xhr.status >= 300 || !payload?.fileId) {
        reject(
          new Error(
            xhr.status === 413
              ? "This PDF exceeds the storage provider's upload limit."
              : (payload?.message ?? "Unable to upload your PDF.")
          )
        )
        return
      }

      resolve(payload.fileId)
    }

    xhr.onerror = () => reject(new Error("Network error while uploading PDF."))
    xhr.send(uploadData)
  })
}
