"use client"

import { useEffect, useMemo, useRef, useTransition } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import toast from "react-hot-toast"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Field,
  FieldError,
  FieldLabel,
  FieldGroup,
} from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"

import { createCollection } from "@/lib/user/collections"
import { CollectionNameSchema } from "@/validations/collection"
import { CollectionParentPicker } from "@/components/user/collections/collection-parent-picker"
import { buildTreeFromDepthList } from "@/lib/user/collection-option-tree"
import { slugify } from "@/utils/slug"

function generateCollectionSlug(value: string) {
  const trimmed = value.trim()
  return trimmed ? slugify(trimmed) : ""
}

const InlineCreateCollectionSchema = z.object({
  name: CollectionNameSchema,
  slug: z
    .string()
    .trim()
    .max(80)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens only"
    )
    .optional(),
  parentId: z.uuid().nullable().optional(),
})

type InlineCreateCollectionInput = z.infer<typeof InlineCreateCollectionSchema>

interface CreateCollectionInlineFormProps {
  parentOptions: { id: string; name: string; depth: number }[]
  defaultParentId?: string | null
  onCreated: (collection: {
    id: string
    slug: string
    name: string
    parentId: string | null
  }) => void
  onCancel: () => void
}

export function CreateCollectionInlineForm({
  parentOptions,
  defaultParentId,
  onCreated,
  onCancel,
}: CreateCollectionInlineFormProps) {
  const [isPending, startTransition] = useTransition()
  const isSlugManuallyEdited = useRef(false)

  const form = useForm<InlineCreateCollectionInput>({
    resolver: zodResolver(InlineCreateCollectionSchema),
    defaultValues: {
      name: "",
      slug: "",
      parentId: defaultParentId ?? null,
    },
  })

  const nameValue = useWatch({
    name: "name",
    control: form.control,
  })

  const slugValue = useWatch({
    name: "slug",
    control: form.control,
  })

  useEffect(() => {
    if (isSlugManuallyEdited.current) return

    const nextSlug = generateCollectionSlug(nameValue ?? "")
    if (nextSlug !== (slugValue ?? "")) {
      form.setValue("slug", nextSlug, {
        shouldDirty: true,
        shouldTouch: true,
      })
    }
  }, [form, nameValue, slugValue])

  // The caller hands us an already-flattened depth list; rebuild the nesting so
  // the picker can render it as a tree.
  const parentTree = useMemo(
    () => buildTreeFromDepthList(parentOptions),
    [parentOptions]
  )

  function handleSubmit(values: InlineCreateCollectionInput) {
    startTransition(async () => {
      const parentId = values.parentId ?? null

      const result = await createCollection({
        name: values.name,
        slug: values.slug,
        description: "",
        parentId,
      })

      if (!result.ok) {
        toast.error(result.error || "Failed to create collection.")
        return
      }

      toast.success(`Collection "${values.name}" was created`)

      onCreated({
        id: result.data.id,
        slug: result.data.slug,
        name: values.name,
        parentId,
      })

      isSlugManuallyEdited.current = false
      form.reset({ name: "", slug: "", parentId: null })
    })
  }

  const onFormSubmit = (event: React.SyntheticEvent<HTMLFormElement>) => {
    void form.handleSubmit(handleSubmit)(event)
  }

  return (
    <form
      onSubmit={onFormSubmit}
      className="space-y-3 rounded-lg border border-border bg-muted/20 p-3"
    >
      <FieldGroup className="gap-3">
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="inline-collection-name">
                Collection name
              </FieldLabel>
              <Input
                {...field}
                id="inline-collection-name"
                placeholder="Data Structures Revision"
                maxLength={120}
                autoFocus
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          name="slug"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="inline-collection-slug">Slug</FieldLabel>
              <Input
                {...field}
                value={field.value ?? ""}
                id="inline-collection-slug"
                placeholder="data-structures-revision"
                maxLength={80}
                aria-invalid={fieldState.invalid}
                onChange={(event) => {
                  isSlugManuallyEdited.current = true
                  field.onChange(event)
                }}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {parentTree.length > 0 && (
          <Controller
            name="parentId"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="inline-collection-parent">
                  Parent collection
                </FieldLabel>
                <CollectionParentPicker
                  id="inline-collection-parent"
                  nodes={parentTree}
                  value={field.value ?? null}
                  onChange={(parentId) => field.onChange(parentId)}
                />
              </Field>
            )}
          />
        )}
      </FieldGroup>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? (
            <>
              <Spinner /> Creating...
            </>
          ) : (
            "Create"
          )}
        </Button>
      </div>
    </form>
  )
}
