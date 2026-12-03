import { create } from "zustand"
import { persist } from "zustand/middleware"
import {
  AppearanceMode,
  AppearancePreferences,
  DarkModeVariant,
  Density,
  DEFAULT_PREFERENCES,
  FONT_CATEGORIES,
  FontCategory,
  FontFamily,
  FontSize,
  Radius,
} from "@/lib/appearance/preferences"
import { ThemeName } from "@/lib/appearance/themes"

function isFontInCategory(
  value: unknown,
  category: FontCategory
): value is FontFamily {
  return (
    typeof value === "string" &&
    FONT_CATEGORIES[category].includes(value as FontFamily)
  )
}

interface AppearanceStore extends AppearancePreferences {
  setMode: (mode: AppearanceMode) => void
  setDarkModeVariant: (variant: DarkModeVariant) => void
  setTheme: (theme: ThemeName) => void
  setHeadingFont: (fontFamily: FontFamily) => void
  setBodyFont: (fontFamily: FontFamily) => void
  setFontSize: (fontSize: FontSize) => void
  setRadius: (radius: Radius) => void
  setDensity: (density: Density) => void
  setReduceMotion: (reduceMotion: boolean) => void
  reset: () => void
}

export const useAppearanceStore = create<AppearanceStore>()(
  persist(
    (set) => ({
      ...DEFAULT_PREFERENCES,
      setMode: (mode) => set({ mode }),
      setDarkModeVariant: (darkModeVariant) => set({ darkModeVariant }),
      setTheme: (theme) => set({ theme }),
      setHeadingFont: (headingFont) => set({ headingFont }),
      setBodyFont: (bodyFont) => set({ bodyFont }),
      setFontSize: (fontSize) => set({ fontSize }),
      setRadius: (radius) => set({ radius }),
      setDensity: (density) => set({ density }),
      setReduceMotion: (reduceMotion) => set({ reduceMotion }),
      reset: () => set({ ...DEFAULT_PREFERENCES }),
    }),
    {
      name: "opennotes-preferences",
      merge: (persistedState, currentState) => {
        if (!persistedState || typeof persistedState !== "object") {
          return currentState
        }

        const { fontFamily: legacyFontFamily, ...saved } =
          persistedState as Partial<AppearanceStore> & {
            fontFamily?: FontFamily
          }
        const headingFont = isFontInCategory(saved.headingFont, "heading")
          ? saved.headingFont
          : isFontInCategory(legacyFontFamily, "heading")
            ? legacyFontFamily
            : currentState.headingFont
        const bodyFont = isFontInCategory(saved.bodyFont, "body")
          ? saved.bodyFont
          : isFontInCategory(legacyFontFamily, "body")
            ? legacyFontFamily
            : currentState.bodyFont

        return { ...currentState, ...saved, headingFont, bodyFont }
      },
    }
  )
)

export const useAppearanceMode = () => useAppearanceStore((s) => s.mode)
export const useAppearanceDarkModeVariant = () =>
  useAppearanceStore((s) => s.darkModeVariant)
export const useAppearanceTheme = () => useAppearanceStore((s) => s.theme)
export const useAppearanceHeadingFont = () =>
  useAppearanceStore((s) => s.headingFont)
export const useAppearanceBodyFont = () => useAppearanceStore((s) => s.bodyFont)
export const useAppearanceFontSize = () =>
  useAppearanceStore((s) => s.fontSize)
export const useAppearanceRadius = () => useAppearanceStore((s) => s.radius)
export const useAppearanceDensity = () =>
  useAppearanceStore((s) => s.density)
export const useAppearanceReduceMotion = () =>
  useAppearanceStore((s) => s.reduceMotion)
