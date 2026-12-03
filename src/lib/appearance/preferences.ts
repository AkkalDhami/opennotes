import type { ThemeName } from "./themes"

export type AppearanceMode = "light" | "dark" | "system"

export type DarkModeVariant = "normal" | "pure-black"

export type FontFamily =
  | "geist"
  | "geist-serif"
  | "inter"
  | "manrope"
  | "dm-sans"
  | "source-sans"
  | "roboto"
  | "open-sans"
  | "plus-jakarta-sans"
  | "space-grotesk"
  | "sora"
  | "figtree"
  | "outfit"
  | "nunito"
  | "literata"
  | "public-sans"
  | "bricolage-grotesque"
  | "montserrat"
  | "lora"
  | "merriweather"
  | "playfair-display"
  | "source-serif-pro"
  | "fraunces"
  | "geist-mono"
  | "jetbrains-mono"
  | "fira-code"
  | "roboto-mono"
  | "source-code-pro"
  | "space-mono"
  | "ibm-plex-mono"
  | "serif"
  | "mono"
  | "instrument-sans"
  | "google-sans"
  | "google-sans-flex"
  | "instrument-serif"
  | "satoshi"
  | "roboto-serif"
  | "cinzel"
  | "spectral"
  | "ibm-plex-serif"

export type FontSize = "small" | "medium" | "large"

export type Radius = "none" | "compact" | "default" | "rounded"

export type Density = "compact" | "comfortable" | "spacious"

export interface AppearancePreferences {
  mode: AppearanceMode
  darkModeVariant: DarkModeVariant
  theme: ThemeName
  headingFont: FontFamily
  bodyFont: FontFamily
  fontSize: FontSize
  radius: Radius
  density: Density
  reduceMotion: boolean
}

export const DEFAULT_PREFERENCES: AppearancePreferences = {
  mode: "system",
  darkModeVariant: "normal",
  theme: "ember",
  headingFont: "geist-serif",
  bodyFont: "geist",
  fontSize: "medium",
  radius: "default",
  density: "comfortable",
  reduceMotion: false,
}

export const RADIUS_REM: Record<Radius, number> = {
  none: 0,
  compact: 0.375,
  default: 0.5,
  rounded: 1,
}

export const FONT_SIZE_PX: Record<FontSize, number> = {
  small: 14,
  medium: 16,
  large: 18,
}

export const FONT_LABELS: Record<FontFamily, string> = {
  geist: "Geist",
  "geist-serif": "Geist Serif",
  inter: "Inter",
  manrope: "Manrope",
  "instrument-sans": "Instrument Sans",
  "instrument-serif": "Instrument Serif",
  "dm-sans": "DM Sans",
  "source-sans": "Source Sans 3",
  roboto: "Roboto",
  sora: "Sora",
  montserrat: "Montserrat",
  "open-sans": "Open Sans",
  "plus-jakarta-sans": "Plus Jakarta Sans",
  "space-grotesk": "Space Grotesk",
  figtree: "Figtree",
  outfit: "Outfit",
  "public-sans": "Public Sans",
  "bricolage-grotesque": "Bricolage Grotesque",
  lora: "Lora",
  merriweather: "Merriweather",
  "playfair-display": "Playfair Display",
  "source-serif-pro": "Source Serif 4",
  fraunces: "Fraunces",
  "geist-mono": "Geist Mono",
  "jetbrains-mono": "JetBrains Mono",
  "fira-code": "Fira Code",
  "roboto-mono": "Roboto Mono",
  "source-code-pro": "Source Code Pro",
  "space-mono": "Space Mono",
  "ibm-plex-mono": "IBM Plex Mono",
  serif: "Serif",
  mono: "Monospace",
  "google-sans": "Google Sans",
  satoshi: "Satoshi",
  literata: "Literata",
  "google-sans-flex": "Google Sans Flex",
  "ibm-plex-serif": "IBM Plex Serif",
  "roboto-serif": "Roboto Serif",
  cinzel: "Cinzel",
  spectral: "Spectral",
  nunito: "Nunito",
}

export type FontCategory = "heading" | "body"

export const CATEGORY_LABELS: Record<FontCategory, string> = {
  heading: "Heading",
  body: "Body",
}

export const FONT_CATEGORIES: Record<FontCategory, FontFamily[]> = {
  heading: [
    "geist-serif",
    "literata",
    "playfair-display",
    "spectral",
    "lora",
    "fraunces",
    "instrument-serif",
    "source-serif-pro",
    "ibm-plex-serif",
    "roboto-serif",
    "cinzel",
    "merriweather",
    "satoshi",
    "geist",
    "inter",
    "manrope",
    "google-sans",
    "google-sans-flex",
    "plus-jakarta-sans",
    "space-grotesk",
    "figtree",
    "outfit",
    "public-sans",
    "instrument-sans",
    "montserrat",
    "nunito",
  ],
  body: [
    "geist",
    "inter",
    "satoshi",
    "figtree",
    "outfit",
    "google-sans",
    "manrope",
    "nunito",
    "instrument-sans",
    "google-sans-flex",
    "dm-sans",
    "source-sans",
    "public-sans",
    "roboto",
    "open-sans",
    "plus-jakarta-sans",
    "space-grotesk",
    "montserrat",
    "sora",
    "bricolage-grotesque",
    "geist-serif",
    "playfair-display",
    "literata",
    "roboto-serif",
    "instrument-serif",
    "cinzel",
    "ibm-plex-serif",
    "source-serif-pro",
    "fraunces",
    "spectral",
    "lora",
  ],
}

export interface DensityTokens {
  cardPadding: string // Tailwind padding class for card-like containers
  listGap: string // Tailwind gap class for stacked lists
  rowPadding: string // Tailwind vertical padding class for table/list rows
  sectionGap: string // Tailwind gap class between major settings sections
}

export const DENSITY_TOKENS: Record<Density, DensityTokens> = {
  compact: {
    cardPadding: "p-3",
    listGap: "gap-2",
    rowPadding: "py-1.5",
    sectionGap: "gap-6",
  },
  comfortable: {
    cardPadding: "p-4",
    listGap: "gap-3",
    rowPadding: "py-2.5",
    sectionGap: "gap-8",
  },
  spacious: {
    cardPadding: "p-6",
    listGap: "gap-4",
    rowPadding: "py-3.5",
    sectionGap: "gap-10",
  },
}

export const DISPLAY_MODE_OPTIONS: {
  value: AppearanceMode
  label: string
  description: string
}[] = [
  {
    value: "light",
    label: "Light",
    description: "Use a light color scheme",
  },
  {
    value: "dark",
    label: "Dark",
    description: "Use a dark color scheme",
  },
  {
    value: "system",
    label: "Use device setting",
    description: "Match your system preference",
  },
]

export const DARK_MODE_VARIANT_OPTIONS: {
  value: DarkModeVariant
  label: string
  description: string
}[] = [
  {
    value: "normal",
    label: "Normal",
    description: "Standard dark theme colors",
  },
  {
    value: "pure-black",
    label: "Pure Black",
    description: "True black background for OLED screens",
  },
]

export const FONT_SIZE_OPTIONS: { value: FontSize; label: string }[] = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
]

export const RADIUS_OPTIONS: { value: Radius; label: string }[] = [
  { value: "none", label: "Sharp" },
  { value: "compact", label: "Compact" },
  { value: "default", label: "Default" },
  { value: "rounded", label: "Rounded" },
]

export const DENSITY_OPTIONS: { value: Density; label: string }[] = [
  { value: "compact", label: "Compact" },
  { value: "comfortable", label: "Comfortable" },
  { value: "spacious", label: "Spacious" },
]
