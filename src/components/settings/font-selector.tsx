"use client"

import { useState } from "react"

import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowDown01Icon,
  CheckmarkCircle01Icon,
  TextFontIcon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import {
  CATEGORY_LABELS,
  FONT_CATEGORIES,
  FONT_LABELS,
  type FontCategory,
  type FontFamily,
} from "@/lib/appearance/preferences"
import { FONT_FAMILY_STACKS } from "@/lib/appearance/fonts"
import { useAppearanceStore } from "@/hooks/use-appearance-store"
import { cn } from "@/lib/utils"

export function FontSelector({
  category,
  selectorClassName,
  variant = "default",
}: {
  category: FontCategory
  selectorClassName?: string
  variant?: "default" | "compact" | "select"
}) {
  const fontFamily = useAppearanceStore((s) =>
    category === "heading" ? s.headingFont : s.bodyFont
  )
  const setFontFamily = useAppearanceStore((s) =>
    category === "heading" ? s.setHeadingFont : s.setBodyFont
  )
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const query = searchQuery.trim().toLowerCase()
  const filteredFonts = FONT_CATEGORIES[category].filter(
    (key) =>
      FONT_LABELS[key].toLowerCase().includes(query) ||
      key.toLowerCase().includes(query)
  )

  if (variant === "select") {
    const categoryLabel = CATEGORY_LABELS[category]

    return (
      <Select
        value={fontFamily}
        onValueChange={(value) => setFontFamily(value as FontFamily)}
      >
        <SelectTrigger
          aria-label={`${categoryLabel} font`}
          className={cn("w-full", selectorClassName)}
        >
          <SelectValue>
            {(value: FontFamily | null) => {
              const selectedFont = value ?? fontFamily

              return (
                <span
                  className="truncate"
                  style={{ fontFamily: FONT_FAMILY_STACKS[selectedFont] }}
                >
                  {FONT_LABELS[selectedFont]}
                </span>
              )
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {FONT_CATEGORIES[category].map((key) => (
            <SelectItem key={key} value={key}>
              <span style={{ fontFamily: FONT_FAMILY_STACKS[key] }}>
                {FONT_LABELS[key]}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  }

  if (variant === "compact") {
    const categoryLabel = CATEGORY_LABELS[category]

    return (
      <>
        <CommandItem
          value={`font:${category}:picker`}
          keywords={[
            categoryLabel,
            "font",
            FONT_LABELS[fontFamily],
            ...FONT_CATEGORIES[category].map((key) => FONT_LABELS[key]),
          ]}
          onSelect={() => setExpanded((value) => !value)}
          className="gap-3"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <HugeiconsIcon
              icon={TextFontIcon}
              size={17}
              strokeWidth={2}
              aria-hidden="true"
            />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted-foreground">
              {categoryLabel} font
            </span>
            <span
              className="block truncate"
              style={{ fontFamily: FONT_FAMILY_STACKS[fontFamily] }}
            >
              {FONT_LABELS[fontFamily]}
            </span>
          </span>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            strokeWidth={2}
            className={cn(
              "ml-auto size-4 shrink-0 opacity-60 transition-transform",
              expanded && "rotate-180"
            )}
            aria-hidden="true"
          />
        </CommandItem>

        {expanded &&
          FONT_CATEGORIES[category].map((key) => {
            const isSelected = fontFamily === key

            return (
              <CommandItem
                key={key}
                value={`font:${category}:${key}`}
                keywords={[FONT_LABELS[key], key, categoryLabel]}
                onSelect={() => {
                  setFontFamily(key)
                  setExpanded(false)
                }}
                data-checked={isSelected}
                className="pl-13"
              >
                <span
                  className="min-w-0 flex-1 truncate"
                  style={{ fontFamily: FONT_FAMILY_STACKS[key] }}
                >
                  {FONT_LABELS[key]}
                </span>
              </CommandItem>
            )
          })}
      </>
    )
  }

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (!nextOpen) setSearchQuery("")
      }}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-label={`${CATEGORY_LABELS[category]} font`}
            className={cn(
              "w-full justify-between font-normal sm:w-56",
              selectorClassName
            )}
          >
            <span
              className="truncate"
              style={{ fontFamily: FONT_FAMILY_STACKS[fontFamily] }}
            >
              {FONT_LABELS[fontFamily]}
            </span>
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              strokeWidth={2}
              className="size-4 shrink-0 opacity-60"
              aria-hidden="true"
            />
          </Button>
        }
      />

      <PopoverContent align="start" className="w-56 p-0 sm:w-64">
        <Command shouldFilter={false}>
          <CommandInput
            value={searchQuery}
            onValueChange={setSearchQuery}
            placeholder={`Search ${CATEGORY_LABELS[category].toLowerCase()} fonts...`}
          />

          <CommandList>
            {filteredFonts.length === 0 ? (
              <CommandEmpty>No font found.</CommandEmpty>
            ) : (
              <CommandGroup heading={CATEGORY_LABELS[category]}>
                {filteredFonts.map((key) => {
                  const isSelected = fontFamily === key

                  return (
                    <CommandItem
                      key={key}
                      value={key}
                      onSelect={() => {
                        setFontFamily(key)
                        setOpen(false)
                      }}
                    >
                      <span
                        className="truncate"
                        style={{ fontFamily: FONT_FAMILY_STACKS[key] }}
                      >
                        {FONT_LABELS[key]}
                      </span>
                      <HugeiconsIcon
                        icon={CheckmarkCircle01Icon}
                        strokeWidth={2}
                        className={cn(
                          "ml-auto size-4 shrink-0 text-green-600",
                          isSelected ? "opacity-100" : "opacity-0"
                        )}
                        aria-hidden="true"
                      />
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
