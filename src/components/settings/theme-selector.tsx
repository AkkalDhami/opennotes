"use client"

import { THEME_PREVIEWS } from "@/lib/appearance/themes"
import { useMediaQuery } from "@/hooks/use-media-query"
import { ThemeCard } from "./theme-card"
import { handleRadioGroupKeyDown } from "@/hooks/use-roving-radio-group"
import { useAppearanceStore } from "@/hooks/use-appearance-store"
import { CommandItem } from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { useCallback } from "react"
import { Checkbox } from "@/components/ui/checkbox"

interface ThemeSelectorProps {
  variant?: "cards" | "compact" | "swatches"
  className?: string
}

export function ThemeSelector({
  variant = "cards",
  className,
}: ThemeSelectorProps) {
  const theme = useAppearanceStore((s) => s.theme)
  const setTheme = useAppearanceStore((s) => s.setTheme)
  const mode = useAppearanceStore((s) => s.mode)
  const systemDark = useMediaQuery("(prefers-color-scheme: dark)")
  const effectiveMode =
    mode === "system" ? (systemDark ? "dark" : "light") : mode

  if (variant === "swatches") {
    return (
      <div
        role="group"
        aria-label="Color theme"
        className={cn("flex flex-wrap gap-1.5", className)}
      >
        {THEME_PREVIEWS.map((t) => {
          const selected = theme === t.id
          const label = `${t.name} theme: ${t.description}`

          return (
            <Button
              key={t.id}
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={label}
              aria-pressed={selected}
              title={label}
              onClick={() => setTheme(t.id)}
              style={{ backgroundColor: t.preview.primary }}
              className={cn(
                "shrink-0 rounded-full border-2 border-background p-0 ring-1 ring-border hover:bg-transparent",
                selected &&
                  "border-primary ring-2 ring-primary ring-offset-2 ring-offset-background"
              )}
            />
          )
        })}
      </div>
    )
  }

  if (variant === "compact") {
    return (
      <div
        role="group"
        aria-label="Color theme"
        className={cn("flex flex-wrap gap-1.5 px-1 py-1", className)}
      >
        {THEME_PREVIEWS.map((t) => {
          const selected = theme === t.id
          const label = `${t.name} theme: ${t.description}`

          return (
            <CommandItem
              key={t.id}
              value={`theme:${t.id}`}
              keywords={[t.name, t.description, "theme", "color", "appearance"]}
              onSelect={() => setTheme(t.id)}
              aria-label={label}
              title={label}
              data-checked={selected}
              style={{ backgroundColor: t.preview.primary }}
              className={cn(
                "size-8 shrink-0 cursor-pointer justify-center rounded-full border-2 border-background p-0 ring-1 ring-border [&>svg]:hidden",
                selected &&
                  "border-primary ring-2 ring-primary ring-offset-2 ring-offset-background"
              )}
            />
          )
        })}
      </div>
    )
  }

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      onKeyDown={handleRadioGroupKeyDown}
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-4",
        className
      )}
    >
      {THEME_PREVIEWS.map((t) => (
        <ThemeCard
          key={t.id}
          id={t.id}
          name={t.name}
          description={t.description}
          mode={effectiveMode}
          selected={theme === t.id}
          onSelect={setTheme}
        />
      ))}
    </div>
  )
}

function useToggleDarkModeVariant() {
  const darkModeVariant = useAppearanceStore((s) => s.darkModeVariant)
  const setDarkModeVariant = useAppearanceStore((s) => s.setDarkModeVariant)

  const toggleVariant = useCallback(() => {
    const nextVariant = darkModeVariant === "normal" ? "pure-black" : "normal"

    const updateVariant = () => {
      setDarkModeVariant(nextVariant)
    }

    if (!document.startViewTransition) {
      updateVariant()
      return
    }

    document.startViewTransition(updateVariant)
  }, [darkModeVariant, setDarkModeVariant])

  return { darkModeVariant, toggleVariant }
}

export function DarkModeVariantSelector({ className }: { className?: string }) {
  const { darkModeVariant, toggleVariant } = useToggleDarkModeVariant()
  const isPureBlack = darkModeVariant === "pure-black"

  return (
    <label
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 text-sm",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <Checkbox
          checked={isPureBlack}
          onCheckedChange={toggleVariant}
          aria-label="Pure black dark mode"
        />
        <span className="text-muted-foreground">Pure black</span>
      </div>
      <Kbd>b</Kbd>
    </label>
  )
}
