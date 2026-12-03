"use client"

import { useEffect } from "react"
import { useAppearanceStore } from "@/hooks/use-appearance-store"

export function GlobalShortcutsProvider({
  children,
}: {
  children: React.ReactNode
}) {
  useEffect(() => {
    function handleGlobalShortcuts(event: KeyboardEvent) {
      if (event.isComposing || event.repeat) return

      if (
        event?.key?.toLowerCase() === "b" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.shiftKey
      ) {
        const activeElement = document.activeElement as HTMLElement | null
        const isInputFocused =
          activeElement?.tagName === "INPUT" ||
          activeElement?.tagName === "TEXTAREA" ||
          activeElement?.isContentEditable

        if (isInputFocused) {
          return
        }

        event.preventDefault()
        const { setDarkModeVariant, darkModeVariant } =
          useAppearanceStore.getState()

        const updateVariant = () => {
          setDarkModeVariant(
            darkModeVariant === "normal" ? "pure-black" : "normal"
          )
        }

        if (!document.startViewTransition) {
          updateVariant()
          return
        }

        document.startViewTransition(updateVariant)
      }
    }

    window.addEventListener("keydown", handleGlobalShortcuts)
    return () => window.removeEventListener("keydown", handleGlobalShortcuts)
  }, [])

  return <>{children}</>
}
