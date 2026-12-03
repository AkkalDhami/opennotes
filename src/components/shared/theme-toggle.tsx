"use client"

import { useCallback, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useTheme } from "next-themes"
import { HugeiconsIcon } from "@hugeicons/react"
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons"
import { useAppearanceStore } from "@/hooks/use-appearance-store"
import { CommandItem, CommandShortcut } from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"

function useToggleTheme() {
  const { resolvedTheme, setTheme } = useTheme()
  const setMode = useAppearanceStore((s) => s.setMode)

  const toggleTheme = useCallback(() => {
    const currentTheme =
      resolvedTheme ??
      (document.documentElement.classList.contains("dark") ? "dark" : "light")
    const nextTheme = currentTheme === "dark" ? "light" : "dark"

    const updateTheme = () => {
      setTheme(nextTheme)
      setMode(nextTheme)
    }

    if (!document.startViewTransition) {
      updateTheme()
      return
    }

    document.startViewTransition(updateTheme)
  }, [resolvedTheme, setMode, setTheme])

  return { resolvedTheme, toggleTheme }
}

interface ThemeToggleProps {
  className?: string
  variant?: "icon" | "command"
}

const subscribeToMount = () => () => {}

export function ThemeToggle({ className, variant = "icon" }: ThemeToggleProps) {
  const { resolvedTheme, toggleTheme } = useToggleTheme()
  const isMounted = useSyncExternalStore(
    subscribeToMount,
    () => true,
    () => false
  )

  // The client can restore the local theme before the server has resolved it.
  const currentMode = isMounted ? resolvedTheme : undefined
  const nextMode = currentMode === "dark" ? "light" : "dark"
  const icons = (
    <>
      <HugeiconsIcon
        icon={Sun03Icon}
        size={24}
        color="currentColor"
        strokeWidth={2}
        className="h-[1.3rem] w-[1.3rem] scale-0 -rotate-90 transition-all dark:scale-100 dark:rotate-0"
      />
      <HugeiconsIcon
        icon={Moon02Icon}
        size={24}
        color="currentColor"
        strokeWidth={2}
        className="absolute h-[1.3rem] w-[1.3rem] scale-100 rotate-0 transition-all dark:scale-0 dark:rotate-90"
      />
    </>
  )

  if (variant === "command") {
    return (
      <CommandItem
        value="appearance:toggle-mode"
        keywords={["theme", "mode", "light", "dark", "toggle"]}
        onSelect={toggleTheme}
        className={cn("gap-3", className)}
      >
        <span className="relative flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          {icons}
        </span>
        <span className="flex-1">Switch to {nextMode} mode</span>
        <CommandShortcut className="tracking-normal">
          <Kbd>d</Kbd>
        </CommandShortcut>
        <CommandShortcut className="tracking-normal">
          {currentMode === "dark" ? "Dark" : "Light"}
        </CommandShortcut>
      </CommandItem>
    )
  }

  return (
    <div className={cn("flex items-center justify-center gap-2", className)}>
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleTheme}
        aria-label={`Switch to ${nextMode} mode`}
        className="text-muted-foreground hover:bg-transparent hover:text-foreground dark:hover:bg-transparent"
      >
        {icons}
        <span className="sr-only">Toggle theme</span>
      </Button>
    </div>
  )
}
