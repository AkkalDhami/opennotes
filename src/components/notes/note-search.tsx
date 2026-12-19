"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon, Cancel01Icon } from "@hugeicons/core-free-icons"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  SearchSuggestions,
  useSearchAutocomplete,
} from "@/components/search/search-suggestions"
import {
  buildNoteFiltersQuery,
  parseNoteFilters,
} from "@/lib/notes/note-filters"
import { Route } from "next"
import type { NoteSuggestion } from "@/lib/search/search-types"

const DEBOUNCE_MS = 350

export function NoteSearch({
  autoFocus = true,
  detailPathBase = "/notes",
}: {
  autoFocus?: boolean
  detailPathBase?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  // const { openSearch } = useSearchBox()

  const currentFilters = parseNoteFilters(
    Object.fromEntries(searchParams.entries())
  )

  const [value, setValue] = useState(currentFilters.q ?? "")
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Keep the input in sync if the URL changes from elsewhere (e.g. a tag
  // link, browser back/forward, or "Clear filters").
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(currentFilters.q ?? "")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.get("q")])

  function updateUrl(nextQuery: string) {
    const query = buildNoteFiltersQuery(currentFilters, {
      q: nextQuery || undefined,
      page: undefined, // a new search resets pagination
    })
    router.push(`${pathname}${query}` as Route, { scroll: false })
  }

  /** Searches immediately, cancelling any debounced search already queued. */
  function searchNow(nextQuery: string, suggestion?: NoteSuggestion) {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setValue(nextQuery)

    if (suggestion?.kind === "title" && suggestion.slug) {
      router.push(
        `${detailPathBase}/${encodeURIComponent(suggestion.slug)}` as Route,
        { scroll: false }
      )
      return
    }

    updateUrl(nextQuery)
  }

  // function openDialog() {
  //   if (debounceRef.current) clearTimeout(debounceRef.current)
  //   openSearch({
  //     action: pathname,
  //     params: searchParams.toString(),
  //     initialQuery: value,
  //   })
  // }

  const autocomplete = useSearchAutocomplete({
    value,
    onSubmit: searchNow,
  })

  function handleChange(next: string) {
    setValue(next)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => updateUrl(next), DEBOUNCE_MS)
  }

  function handleClear() {
    autocomplete.close()
    searchNow("")
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  return (
    <div className="relative w-full">
      <InputGroup className="h-14 rounded-lg bg-transparent focus-within:ring-0 dark:bg-transparent">
        <InputGroupAddon className="pr-2 pl-4">
          <HugeiconsIcon
            icon={Search01Icon}
            size={18}
            color="currentColor"
            strokeWidth={2}
            className="text-muted-foreground"
            aria-hidden="true"
          />
        </InputGroupAddon>
        <InputGroupInput
          type="text"
          inputMode="search"
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Search by title, subject, topic, tags, contributor..."
          aria-label="Search notes"
          className="h-full"
          {...autocomplete.inputProps}
        />
        <InputGroupAddon align="inline-end" className="gap-1 pr-2 sm:pr-4">
          {value && (
            <InputGroupButton
              size="icon-xs"
              onClick={handleClear}
              aria-label="Clear search"
            >
              <HugeiconsIcon
                icon={Cancel01Icon}
                size={16}
                color="currentColor"
                strokeWidth={2}
                aria-hidden="true"
              />
            </InputGroupButton>
          )}
        </InputGroupAddon>
      </InputGroup>

      {autocomplete.isOpen && (
        <SearchSuggestions
          suggestions={autocomplete.suggestions}
          activeIndex={autocomplete.activeIndex}
          listboxId={autocomplete.listboxId}
          getOptionProps={autocomplete.getOptionProps}
        />
      )}
    </div>
  )
}
