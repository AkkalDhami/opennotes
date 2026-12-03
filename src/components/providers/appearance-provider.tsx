"use client"

import { useEffect } from "react"
import { useTheme } from "next-themes"
import { RADIUS_REM } from "@/lib/appearance/preferences"
import { FONT_FAMILY_STACKS, FONT_SIZE_VALUES } from "@/lib/appearance/fonts"
import { useAppearanceStore } from "@/hooks/use-appearance-store"

export function AppearanceProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const mode = useAppearanceStore((s) => s.mode)
  const setMode = useAppearanceStore((s) => s.setMode)
  const theme = useAppearanceStore((s) => s.theme)
  const darkModeVariant = useAppearanceStore((s) => s.darkModeVariant)
  const radius = useAppearanceStore((s) => s.radius)
  const headingFont = useAppearanceStore((s) => s.headingFont)
  const bodyFont = useAppearanceStore((s) => s.bodyFont)
  const reduceMotion = useAppearanceStore((s) => s.reduceMotion)
  const fontSize = useAppearanceStore((s) => s.fontSize)
  const { theme: nextTheme, resolvedTheme } = useTheme()

  // Keep the appearance store in sync with next-themes, which owns mode persistence.
  useEffect(() => {
    if (
      (nextTheme === "light" ||
        nextTheme === "dark" ||
        nextTheme === "system") &&
      mode !== nextTheme
    ) {
      setMode(nextTheme)
    }
  }, [mode, nextTheme, setMode])

  // Color mode
  useEffect(() => {
    if (resolvedTheme !== "light" && resolvedTheme !== "dark") return

    const root = document.documentElement
    root.setAttribute("data-mode", resolvedTheme)
    root.style.colorScheme = resolvedTheme
    root.classList.toggle("dark", resolvedTheme === "dark")
    if (resolvedTheme === "dark") {
      root.setAttribute("data-dark-variant", darkModeVariant)
    } else {
      root.removeAttribute("data-dark-variant")
    }
  }, [resolvedTheme, darkModeVariant])

  // Theme
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme)
  }, [theme])

  // Dark mode variant
  useEffect(() => {
    const root = document.documentElement
    if (resolvedTheme === "dark") {
      root.setAttribute("data-dark-variant", darkModeVariant)
    } else {
      root.removeAttribute("data-dark-variant")
    }
  }, [darkModeVariant, resolvedTheme])

  // Radius
  useEffect(() => {
    const rem = RADIUS_REM[radius]

    document.documentElement.style.setProperty("--radius", `${rem}rem`)
  }, [radius])

  // Heading and body fonts
  useEffect(() => {
    const root = document.documentElement
    const headingStack = FONT_FAMILY_STACKS[headingFont]
    const bodyStack = FONT_FAMILY_STACKS[bodyFont]

    if (headingStack) {
      root.style.setProperty("--app-font-heading", headingStack)
    }
    if (bodyStack) {
      root.style.setProperty("--app-font-body", bodyStack)
    }
  }, [headingFont, bodyFont])

  // Font size
  useEffect(() => {
    const value = FONT_SIZE_VALUES[fontSize]

    if (!value) return

    document.documentElement.style.fontSize = value
  }, [fontSize])

  // Reduced motion
  useEffect(() => {
    const root = document.documentElement
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)")

    const apply = () => {
      const effective = reduceMotion || mql.matches

      root.setAttribute("data-reduce-motion", String(effective))
    }

    apply()

    mql.addEventListener("change", apply)

    return () => {
      mql.removeEventListener("change", apply)
    }
  }, [reduceMotion])

  return <>{children}</>
}
