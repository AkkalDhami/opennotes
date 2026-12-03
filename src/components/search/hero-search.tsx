"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import debounce from "debounce"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon } from "@hugeicons/core-free-icons"

import { cn } from "@/lib/utils"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import {
  SearchSuggestions,
  useSearchAutocomplete,
} from "@/components/search/search-suggestions"
import { Route } from "next"
import { BorderBeam } from "@/components/ui/border-beam"
import { useSearchBox } from "@/components/search/search-box"
import type { NoteSuggestion } from "@/lib/search/search-types"
import { Kbd } from "@/components/ui/kbd"

interface HeroSearchProps {
  className?: string
  action?: string
  placeholder?: string
}

export function HeroSearch({
  className,
  action = "/notes",
  placeholder = "Search notes, descriptions, subjects, topics...",
}: HeroSearchProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { openSearch } = useSearchBox()

  const [query, setQuery] = React.useState(searchParams.get("q") ?? "")

  const pushQuery = React.useCallback(
    (value: string) => {
      const trimmed = value.trim()
      const params = new URLSearchParams(searchParams.toString())

      if (trimmed) {
        params.set("q", trimmed)
      } else {
        params.delete("q")
      }

      const queryString = params.toString()

      router.push(
        (queryString ? `${action}?${queryString}` : action) as Route,
        {
          scroll: false,
        }
      )
    },
    [router, action, searchParams]
  )

  const search = React.useMemo(() => debounce(pushQuery, 400), [pushQuery])

  React.useEffect(() => {
    return () => {
      search.clear()
    }
  }, [search])

  /** Picking a suggestion or pressing Enter shouldn't wait out the debounce. */
  const submitNow = React.useCallback(
    (value: string, suggestion?: NoteSuggestion) => {
      search.clear()
      setQuery(value)

      if (suggestion?.kind === "title" && suggestion.slug) {
        router.push(`/notes/${encodeURIComponent(suggestion.slug)}` as Route, {
          scroll: false,
        })
        return
      }

      pushQuery(value)
    },
    [search, pushQuery, router]
  )

  const openDialog = React.useCallback(() => {
    search.clear()
    openSearch({
      action,
      params: searchParams.toString(),
      initialQuery: query,
    })
  }, [action, openSearch, query, search, searchParams])

  const autocomplete = useSearchAutocomplete({
    value: query,
    onSubmit: submitNow,
  })

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value

    setQuery(value)
    search(value)
  }

  return (
    <div className={cn("relative w-full", className)}>
      <label htmlFor="hero-search-input" className="sr-only">
        Search notes, descriptions, subjects, and topics
      </label>

      <InputGroup
        className={cn(
          "relative h-14 rounded-lg border bg-transparent px-2 dark:bg-transparent",
          "focus-within:border-primary/50 focus-within:ring-0 [[data-slot=input-group-control]:focus-visible]:ring-0"
        )}
      >
        <BorderBeam
          duration={4}
          size={100}
          className="-bottom-px from-transparent via-primary to-transparent"
        />
        <InputGroupAddon className="mr-2 pl-3">
          <HugeiconsIcon
            icon={Search01Icon}
            size={21}
            strokeWidth={2}
            className="shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </InputGroupAddon>

        <InputGroupInput
          id="hero-search-input"
          name="q"
          type="search"
          inputMode="search"
          value={query}
          onChange={handleChange}
          placeholder={placeholder}
          className="h-full rounded-full text-base focus-visible:ring-0"
          {...autocomplete.inputProps}
        />
        <InputGroupAddon align="inline-end" className="mr-1 pr-1">
          <InputGroupText
            onClick={openDialog}
            aria-label="Open search dialog"
            aria-keyshortcuts="Control+K Meta+K"
            title="Open search dialog (Ctrl/Cmd+K)"
          >
            <Kbd>Ctrl K</Kbd>
            <HugeiconsIcon
              icon={Search01Icon}
              size={15}
              strokeWidth={2}
              className="sm:hidden"
              aria-hidden="true"
            />
          </InputGroupText>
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
