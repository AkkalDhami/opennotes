"use client"

import { useCallback, useEffect, useMemo, useState, useTransition } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon, FilterIcon } from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"

import { Route } from "next"
import { NOTE_STATUSES } from "@/validations/note"
import { STATUS_CONFIG } from "@/types/contribution"
import { ALL, SearchableFilter } from "@/components/ui/searchable-filter"

export interface FilterOption {
  label: string
  value: string
  /** Present on course options so the list can be scoped to the selected education level. */
  levelId?: string
}

interface ContributionFiltersProps {
  subjectOptions: FilterOption[]
  levelOptions: FilterOption[]
  courseOptions: FilterOption[]
}

const SORT_LABELS: Record<string, string> = {
  newest: "Newest",
  oldest: "Oldest",
  most_downloaded: "Most Downloaded",
}

function FilterFields({
  subjectOptions,
  levelOptions,
  courseOptions,
}: ContributionFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()

  const [searchValue, setSearchValue] = useState(
    searchParams.get("search") ?? ""
  )

  const status = searchParams.get("status") ?? "ALL"
  const subject = searchParams.get("subject") ?? ""
  const level = searchParams.get("level") ?? ""
  const course = searchParams.get("course") ?? ""
  const sort = searchParams.get("sort") ?? "newest"

  const filteredCourseOptions = useMemo(() => {
    if (!level) return courseOptions
    return courseOptions.filter((option) => option.levelId === level)
  }, [courseOptions, level])

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString())

      for (const [key, value] of Object.entries(updates)) {
        if (value && value !== "ALL" && value.length > 0) {
          params.set(key, value)
        } else {
          params.delete(key)
        }
      }

      params.delete("page")

      const query = params.toString()
      startTransition(() => {
        router.push((query ? `${pathname}?${query}` : pathname) as Route)
      })
    },
    [pathname, router, searchParams]
  )

  const updateParam = useCallback(
    (key: string, value: string | null) => updateParams({ [key]: value }),
    [updateParams]
  )

  const hasActiveFilters =
    Boolean(searchParams.get("search")) ||
    status !== "ALL" ||
    Boolean(subject) ||
    Boolean(level) ||
    Boolean(course) ||
    sort !== "newest"

  const clearFilters = () => {
    setSearchValue("")
    startTransition(() => {
      router.push(pathname as Route)
    })
  }

  useEffect(() => {
    const query = searchValue.trim()

    const timeout = setTimeout(() => {
      const currentSearch = searchParams.get("search") ?? ""
      if (query === currentSearch) return

      const params = new URLSearchParams(searchParams.toString())

      if (query) {
        params.set("search", query)
      } else {
        params.delete("search")
      }

      params.delete("page")

      startTransition(() => {
        router.replace(`${pathname}?${params.toString()}` as Route)
      })
    }, 400)

    return () => clearTimeout(timeout)
  }, [searchValue, searchParams, pathname, router, startTransition])

  return (
    <div className="flex flex-col gap-3">
      <InputGroup>
        <InputGroupInput
          value={searchValue}
          onChange={(event) => setSearchValue(event.target.value)}
          placeholder="Search by title, subject, category, course, topic, or tags"
          className="pl-9"
        />
        <InputGroupAddon>
          <HugeiconsIcon
            icon={Search01Icon}
            size={16}
            color="currentColor"
            strokeWidth={2}
            className="size-4 text-muted-foreground"
          />
        </InputGroupAddon>
      </InputGroup>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        <Select
          value={status}
          onValueChange={(value) =>
            updateParam("status", value === status ? null : value)
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent className="w-full">
            <SelectItem value="ALL">All statuses</SelectItem>
            {NOTE_STATUSES.filter((status) => status !== "REMOVED").map(
              (value) => (
                <SelectItem key={value} value={value}>
                  {STATUS_CONFIG[value].label}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>

        <SearchableFilter
          value={subject}
          onValueChange={(nextValue) =>
            updateParam(
              "subject",
              nextValue === ALL && nextValue !== subject
                ? null
                : nextValue || null
            )
          }
          options={subjectOptions}
          placeholder="Search subjects.."
          ariaLabel="Search subjects..."
        />

        <SearchableFilter
          value={level}
          onValueChange={(nextValue) =>
            updateParams({
              level:
                nextValue === ALL && nextValue !== level
                  ? null
                  : nextValue || null,
              course: null,
            })
          }
          options={levelOptions}
          placeholder="Search education levels.."
          ariaLabel="Search levels..."
        />

        <SearchableFilter
          value={course}
          onValueChange={(nextValue) =>
            updateParam(
              "course",
              nextValue === ALL && nextValue !== course
                ? null
                : nextValue || null
            )
          }
          options={filteredCourseOptions}
          placeholder="Search courses.."
          ariaLabel="Search courses..."
          disabled={!level}
        />

        <Select
          value={sort}
          onValueChange={(value) =>
            updateParam("sort", value === sort ? null : value)
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent className="w-full">
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {hasActiveFilters ? (
        <Button
          variant="ghost"
          size="sm"
          className="w-fit text-muted-foreground"
          onClick={clearFilters}
        >
          Clear filters
        </Button>
      ) : null}
    </div>
  )
}

export function ContributionFilters(props: ContributionFiltersProps) {
  return (
    <>
      <div className="hidden rounded-xl border bg-card p-4 md:block">
        <FilterFields {...props} />
      </div>

      <div className="md:hidden">
        <Drawer swipeDirection="down" showSwipeHandle>
          <DrawerTrigger
            render={
              <Button variant="outline" className="w-full gap-2">
                <HugeiconsIcon
                  icon={FilterIcon}
                  size={16}
                  color="currentColor"
                  strokeWidth={2}
                  className="size-4"
                />
                Filters
              </Button>
            }
          ></DrawerTrigger>
          <DrawerContent className="max-h-[85vh] overflow-y-auto px-4 pb-6">
            <DrawerHeader className="px-0 pb-0">
              <DrawerTitle className={"text-lg"}>Filter notes</DrawerTitle>
            </DrawerHeader>
            <div className="mt-4">
              <FilterFields {...props} />
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </>
  )
}
