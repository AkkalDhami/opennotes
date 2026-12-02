"use client"

import { useId, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { FilterIcon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  buildNoteFiltersQuery,
  getActiveFilterChips,
  hasActiveFilters,
  parseNoteFilters,
} from "@/lib/notes/note-filters"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"
import type { SelectOption } from "@/components/shared/search-select"
import { cn } from "@/lib/utils"
import { NoteFilterState } from "@/types/note"
import { Route } from "next"
import { slugToTitle } from "@/utils/slug"

export interface NoteFilterOptions {
  educationLevels: SelectOption[]
  grades: SelectOption[]
  subjects: SelectOption[]
  topics: SelectOption[]
  courses: SelectOption[]
  academicYears: SelectOption[]
  contributors: SelectOption[]
  tags: SelectOption[]
}

interface NoteFiltersProps {
  options: NoteFilterOptions
}

const EDUCATION_LEVEL_LABELS: Record<string, string> = {
  primary: "Primary",
  secondary: "Secondary",
  "plus-two": "+2",
  undergraduate: "Undergraduate",
  postgraduate: "Postgraduate",
  other: "Other",
}

const ALL = "__all"

function FilterCombobox({
  id,
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder = "Search...",
  multiple = false,
}: {
  id?: string
  options: SelectOption[]
  value: string | string[]
  onChange: (value: string | string[]) => void
  placeholder: string
  searchPlaceholder?: string
  multiple?: boolean
}) {
  if (multiple) {
    const selectedValues = Array.isArray(value) ? value : []
    const selectedItems = options.filter((o) => selectedValues.includes(o.id))
    const triggerLabel =
      selectedItems.length === 0
        ? placeholder
        : selectedItems.length === 1
          ? selectedItems[0].name
          : `${selectedItems.length} selected`

    return (
      <Combobox
        multiple
        items={options}
        value={selectedItems}
        onValueChange={(nextItems: SelectOption[]) =>
          onChange(nextItems.map((i) => i.id))
        }
        isItemEqualToValue={(a: SelectOption, b: SelectOption) => a.id === b.id}
        itemToStringLabel={(item: SelectOption) => item.name}
        itemToStringValue={(item: SelectOption) => item.id}
      >
        <ComboboxTrigger
          id={id}
          className="flex h-9 w-full items-center justify-between gap-1.5 rounded-md border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30 dark:hover:bg-input/50"
        >
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-left",
              selectedItems.length === 0 && "text-muted-foreground"
            )}
          >
            {triggerLabel}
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
          <ComboboxEmpty>No results found.</ComboboxEmpty>
          <ComboboxList>
            {(item: SelectOption) => (
              <ComboboxItem key={item.id} value={item}>
                {item.name}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    )
  }

  const singleValue = Array.isArray(value) ? (value[0] ?? "") : value
  const items: SelectOption[] = [{ id: ALL, name: placeholder }, ...options]
  const selectedItem = singleValue
    ? (options.find((o) => o.id === singleValue) ?? items[0])
    : items[0]

  return (
    <Combobox
      items={items}
      value={selectedItem}
      onValueChange={(item: SelectOption | null) =>
        onChange(!item || item.id === ALL ? "" : item.id)
      }
      isItemEqualToValue={(a: SelectOption | null, b: SelectOption | null) =>
        a?.id === b?.id
      }
      itemToStringLabel={(item: SelectOption) => item.name}
      itemToStringValue={(item: SelectOption) => item.id}
    >
      <ComboboxTrigger
        id={id}
        className="flex h-9 w-full items-center justify-between gap-1.5 rounded-md border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30 dark:hover:bg-input/50"
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate text-left",
            !singleValue && "text-muted-foreground"
          )}
        >
          {selectedItem.name}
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
        <ComboboxEmpty>No results found.</ComboboxEmpty>
        <ComboboxList>
          {(item: SelectOption) => (
            <ComboboxItem key={item.id} value={item}>
              {item.name}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

/** FilterCombobox has no built-in label — this keeps every field consistently labeled. */
function FilterField({
  label,
  htmlFor,
  children,
}: {
  label: string
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <div className="relative space-y-2">
      <label
        htmlFor={htmlFor}
        className="mb-1 text-xs font-medium text-muted-foreground"
      >
        {label}
      </label>
      {children}
    </div>
  )
}

export function NoteFilters({ options }: NoteFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [mobileOpen, setMobileOpen] = useState(false)

  const id = useId()

  const filters = parseNoteFilters(Object.fromEntries(searchParams.entries()))
  const chips = getActiveFilterChips(filters, {
    educationLevelLabels: EDUCATION_LEVEL_LABELS,
  })
  const filtersActive = hasActiveFilters(filters)

  function applyFilter(patch: Partial<NoteFilterState>) {
    const query = buildNoteFiltersQuery(filters, { ...patch, page: undefined })
    router.push(`${pathname}${query}` as Route, { scroll: false })
  }

  function handleSingleChange(
    field: keyof NoteFilterState
  ): (value: string | string[]) => void {
    return (value) => {
      const next = Array.isArray(value) ? value[0] : value
      applyFilter({ [field]: next || undefined } as Partial<NoteFilterState>)
    }
  }

  function removeChip(key: keyof NoteFilterState, value?: string) {
    if (key === "tags" && value) {
      applyFilter({ tags: (filters.tags ?? []).filter((t) => t !== value) })
      return
    }
    applyFilter({ [key]: undefined } as Partial<NoteFilterState>)
  }

  function clearAll() {
    const query = buildNoteFiltersQuery({ view: filters.view })
    router.push(`${pathname}${query}` as Route, { scroll: false })
    setMobileOpen(false)
  }

  const fields = (
    <div className="relative grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <FilterField label="Educational Level" htmlFor="filter-education-level">
        <FilterCombobox
          id="filter-education-level"
          placeholder="Any level"
          searchPlaceholder="Search levels..."
          value={filters.educationLevel ?? ""}
          options={options.educationLevels}
          onChange={handleSingleChange("educationLevel")}
        />
      </FilterField>

      <FilterField label="Grade" htmlFor="filter-grade">
        <FilterCombobox
          id="filter-grade"
          placeholder="Any grade"
          searchPlaceholder="Search grades..."
          value={filters.grade ?? ""}
          options={options.grades}
          onChange={handleSingleChange("grade")}
        />
      </FilterField>

      <FilterField label="Subject" htmlFor="filter-subject">
        <FilterCombobox
          id="filter-subject"
          placeholder="Any subject"
          searchPlaceholder="Search subjects..."
          value={filters.subject ?? ""}
          options={options.subjects}
          onChange={handleSingleChange("subject")}
        />
      </FilterField>

      <FilterField label="Topic" htmlFor="filter-topic">
        <FilterCombobox
          id="filter-topic"
          placeholder="Any topic"
          searchPlaceholder="Search topics..."
          value={filters.topic ?? ""}
          options={options.topics}
          onChange={handleSingleChange("topic")}
        />
      </FilterField>

      <FilterField label="Academic Year" htmlFor="filter-academic-year">
        <FilterCombobox
          id="filter-academic-year"
          placeholder="Any year"
          searchPlaceholder="Search years..."
          value={filters.academicYear ?? ""}
          options={options.academicYears}
          onChange={handleSingleChange("academicYear")}
        />
      </FilterField>

      <FilterField label="Contributor" htmlFor="filter-contributor">
        <FilterCombobox
          id="filter-contributor"
          placeholder="Any contributor"
          searchPlaceholder="Search contributors..."
          value={filters.contributor ?? ""}
          options={options.contributors}
          onChange={handleSingleChange("contributor")}
        />
      </FilterField>
    </div>
  )

  return (
    <div className="space-y-3">
      <div className="hidden rounded-lg border bg-card p-4 lg:block">
        {fields}
      </div>

      <div className="flex items-center gap-2 lg:hidden">
        <Drawer
          swipeDirection="down"
          open={mobileOpen}
          showSwipeHandle
          onOpenChange={setMobileOpen}
        >
          <DrawerTrigger
            render={
              <Button variant="outline" className="gap-2">
                <HugeiconsIcon
                  icon={FilterIcon}
                  size={16}
                  color="currentColor"
                  strokeWidth={2}
                  className="size-4"
                />
                Filters
                {filtersActive && (
                  <Badge variant="secondary" className="ml-1">
                    {chips.length}
                  </Badge>
                )}
              </Button>
            }
          />
          <DrawerContent className="p-4">
            <DrawerHeader className="my-2 p-0">
              <DrawerTitle className={"text-lg font-medium"}>
                Filter notes
              </DrawerTitle>
            </DrawerHeader>
            <div className="">{fields}</div>
            <DrawerFooter className="mt-4 flex-row gap-2 p-0">
              {filtersActive && (
                <Button variant="ghost" onClick={clearAll} className="flex-1">
                  Clear filters
                </Button>
              )}
              <Button onClick={() => setMobileOpen(false)} className="flex-1">
                Show results
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>

        {filtersActive && (
          <Button variant="ghost" size="sm" onClick={clearAll}>
            Clear filters
          </Button>
        )}
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <Badge
              key={`${id}-${chip.key}-${chip.value ?? chip.label}`}
              variant="secondary"
              className="gap-1 pr-1"
            >
              {slugToTitle(chip.label)}
              <button
                type="button"
                onClick={() => removeChip(chip.key, chip.value)}
                className="rounded-full p-0.5 hover:bg-muted-foreground/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  size={12}
                  color="currentColor"
                  strokeWidth={2}
                  className="size-3"
                />
                <span className="sr-only">Remove {chip.label} filter</span>
              </button>
            </Badge>
          ))}
          <Button
            variant="link"
            size="sm"
            onClick={clearAll}
            className="hidden h-auto p-0 text-muted-foreground lg:inline-flex"
          >
            Clear all
          </Button>
        </div>
      )}
    </div>
  )
}
