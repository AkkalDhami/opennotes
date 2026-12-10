export type ThemeName =
  | "steeler"
  | "vesper"
  | "claude"
  | "midnight"
  | "incognito"
  | "paper"
  | "ember"
  | "teal"
  | "ocean-blue"
  | "midnight-azure"
  | "graphite-studio"
  | "forest-grove"
  | "deep-green"
  | "emerald-study"
  | "royal-violet"
  | "rosewood"
  | "warm-sand"
  | "paper-cream"
  | "slate"
  | "nordic"
  | "deep-purple"
  | "volt"
  | "cosmic-navy"

export interface ThemeTokens {
  background: string
  foreground: string
  card: string
  cardForeground: string
  popover: string
  popoverForeground: string
  primary: string
  primaryForeground: string
  secondary: string
  secondaryForeground: string
  muted: string
  mutedForeground: string
  accent: string
  accentForeground: string
  destructive: string
  destructiveForeground: string
  border: string
  input: string
  ring: string
  sidebar: string
  sidebarForeground: string
  sidebarPrimary: string
  sidebarPrimaryForeground: string
  sidebarAccent: string
  sidebarBorder: string
  sidebarRing: string
  chart1: string
  chart2: string
  chart3: string
  chart4: string
  chart5: string
}

export interface ThemeSeed {
  id: ThemeName
  name: string
  description: string
  neutralHue: number
  neutralSat: number
  primaryHue: number
  primarySat: number
  accentHue: number
  accentSat: number
  /** Exact per-mode token overrides (hex). Applied after the generated tokens. */
  overrides?: {
    light?: Partial<ThemeTokens>
    dark?: Partial<ThemeTokens>
  }
}

export interface ThemeDefinition extends ThemeSeed {
  light: ThemeTokens
  dark: ThemeTokens
}

/** Minimal metadata used by theme cards — kept separate from full token objects (spec #19). */
export interface ThemePreviewMeta {
  id: ThemeName
  name: string
  description: string
  preview: {
    background: string
    foreground: string
    primary: string
    card: string
  }
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100
  l /= 100
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  const toHex = (x: number) =>
    Math.round(255 * x)
      .toString(16)
      .padStart(2, "0")
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`
}

/* ---------- Contrast helpers (WCAG 2.x) ---------- */

const AA = 4.5

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/**
 * Builds a solid color + readable foreground. Picks whichever of a light or
 * dark foreground contrasts more, then nudges the background lightness
 * until the pair reaches AA (4.5:1).
 */
function solveSolid(
  h: number,
  s: number,
  startL: number,
  fgHue: number,
  lockLight?: string
): { bg: string; fg: string } {
  const light = lockLight ?? hslToHex(fgHue, 20, 98)
  const dark = hslToHex(fgHue, 20, 8)
  let l = startL
  let bg = hslToHex(h, s, l)
  const useDark =
    !lockLight && contrastRatio(dark, bg) > contrastRatio(light, bg)
  const fg = useDark ? dark : light

  for (let i = 0; i < 60 && contrastRatio(fg, bg) < AA; i++) {
    l += useDark ? 1 : -1
    if (l < 5 || l > 95) break
    bg = hslToHex(h, s, l)
  }
  return { bg, fg }
}

/** Text color that is nudged lighter (dark mode) or darker (light mode) until it passes AA on `bg`. */
function fitText(
  h: number,
  s: number,
  startL: number,
  bg: string,
  dark: boolean
): string {
  let l = startL
  let fg = hslToHex(h, s, l)
  for (let i = 0; i < 60 && contrastRatio(fg, bg) < AA; i++) {
    l += dark ? 1 : -1
    if (l < 0 || l > 100) break
    fg = hslToHex(h, s, l)
  }
  return fg
}

/** Sets primary + foreground and keeps ring / sidebar variants in sync. */
function primaryOverrides(
  primary: string,
  foreground: string
): Partial<ThemeTokens> {
  return {
    primary,
    primaryForeground: foreground,
    ring: primary,
    sidebarPrimary: primary,
    sidebarPrimaryForeground: foreground,
    sidebarRing: primary,
  }
}

/** Pure black app + sidebar background (dark mode). */
const PURE_BLACK: Partial<ThemeTokens> = {
  background: "#000000",
  sidebar: "#000000",
}

export const THEME_SEEDS: ThemeSeed[] = [
  {
    id: "midnight",
    name: "Midnight",
    description: "Midnight & dark",
    neutralHue: 0,
    neutralSat: 0,
    primaryHue: 0,
    primarySat: 0,
    accentHue: 80,
    accentSat: 100,
    overrides: {
      dark: {
        ...primaryOverrides("#ffffff", "#121212"),
        chart1: "#ffffff",
      },
      light: {
        ...primaryOverrides("#121212", "#ffffff"),
        chart1: "#121212",
      },
    },
  },
  {
    id: "claude",
    name: "Claude",
    description: "Claude, theme for claude users",
    neutralHue: 0,
    neutralSat: 0,
    primaryHue: 0,
    primarySat: 0,
    accentHue: 80,
    accentSat: 100,
    overrides: {
      dark: {
        ...primaryOverrides("#c96442", "#ffffff"),
        chart1: "#c96442",
      },
      light: {
        ...primaryOverrides("#c96442", "#ffffff"),
        chart1: "#c96442",
      },
    },
  },
  {
    id: "incognito",
    name: "Incognito",
    description: "Monochrome with a bold orange accent",
    neutralHue: 0,
    neutralSat: 0,
    primaryHue: 0,
    primarySat: 0,
    accentHue: 16,
    accentSat: 100,
    overrides: {
      dark: {
        ...primaryOverrides("#ff5b1e", "#ffffff"),
        chart1: "#ff5b1e",
      },
      light: {
        ...primaryOverrides("#ff5b1e", "#ffffff"),
        chart1: "#ff5b1e",
      },
    },
  },
  {
    id: "paper",
    name: "Paper",
    description: "Paper & dark",
    neutralHue: 0,
    neutralSat: 0,
    primaryHue: 0,
    primarySat: 0,
    accentHue: 80,
    accentSat: 100,
    overrides: {
      dark: {
        ...primaryOverrides("#005ae9", "#ffffff"),
        chart1: "#005ae9",
      },
      light: {
        ...primaryOverrides("#005ae9", "#ffffff"),
        chart1: "#005ae9",
      },
    },
  },
  {
    id: "volt",
    name: "Volt",
    description: "Bold & energetic",
    neutralHue: 255,
    neutralSat: 8,
    primaryHue: 89,
    primarySat: 85,
    accentHue: 28,
    accentSat: 55,
    overrides: {
      dark: {
        ...primaryOverrides("#9cf042", "#000000"),
        chart1: "#9cf042",
      },
      light: {
        ...primaryOverrides("#9cf042", "#000000"),
        chart1: "#9cf042",
      },
    },
  },
  {
    id: "vesper",
    name: "Vesper",
    description: "Vesper & dark",
    neutralHue: 255,
    neutralSat: 8,
    primaryHue: 89,
    primarySat: 85,
    accentHue: 28,
    accentSat: 55,
    overrides: {
      dark: {
        ...primaryOverrides("#eab88eff", "#000000"),
        chart1: "#eab88eff",
      },
      light: {
        ...primaryOverrides("#eab88eff", "#000000"),
        chart1: "#eab88eff",
      },
    },
  },
  {
    id: "steeler",
    name: "Steeler",
    description: "Steeler & dark",
    neutralHue: 255,
    neutralSat: 8,
    primaryHue: 89,
    primarySat: 85,
    accentHue: 28,
    accentSat: 55,
    overrides: {
      dark: {
        ...primaryOverrides("#ffb81c", "#000000"),
        chart1: "#ffb81c",
      },
      light: {
        ...primaryOverrides("#ffb81c", "#000000"),
        chart1: "#ffb81c",
      },
    },
  },
  {
    id: "cosmic-navy",
    name: "Cosmic Navy",
    description: "Deep navy & electric blue",
    neutralHue: 225,
    neutralSat: 18,
    primaryHue: 222,
    primarySat: 75,
    accentHue: 215,
    accentSat: 55,
    overrides: {
      dark: {
        ...primaryOverrides("#4571d3", "#ffffff"),
        chart1: "#4571d3",
      },
      light: {
        ...primaryOverrides("#4571d3", "#ffffff"),
        chart1: "#4571d3",
      },
    },
  },

  {
    id: "ocean-blue",
    name: "Ocean Blue",
    description: "Clear & confident",
    neutralHue: 212,
    neutralSat: 14,
    primaryHue: 210,
    primarySat: 75,
    accentHue: 198,
    accentSat: 60,
    overrides: {
      dark: {
        ...primaryOverrides("#1d73c9", "#ffffff"),
        chart1: "#1d73c9",
      },
      light: {
        ...primaryOverrides("#1d73c9", "#ffffff"),
        chart1: "#1d73c9",
      },
    },
  },
  {
    id: "deep-purple",
    name: "Deep Purple",
    description: "Vibrant & elegant",
    neutralHue: 270,
    neutralSat: 10,
    primaryHue: 270,
    primarySat: 50,
    accentHue: 280,
    accentSat: 40,
    overrides: {
      dark: {
        ...primaryOverrides("#753bb0", "#ffffff"),
        chart1: "#753bb0",
      },
      light: {
        ...primaryOverrides("#753bb0", "#ffffff"),
        chart1: "#753bb0",
      },
    },
  },
  {
    id: "ember",
    name: "Ember",
    description: "Charcoal & warm orange",
    neutralHue: 30,
    neutralSat: 8,
    primaryHue: 28,
    primarySat: 85,
    accentHue: 32,
    accentSat: 55,
    overrides: {
      dark: {
        ...primaryOverrides("#b35b0f", "#ffffff"),
        chart1: "#b35b0f",
      },
      light: {
        ...primaryOverrides("#b35b0f", "#ffffff"),
        chart1: "#b35b0f",
      },
    },
  },
  {
    id: "teal",
    name: "Teal Study",
    description: "Cool & serene",
    neutralHue: 180,
    neutralSat: 10,
    primaryHue: 180,
    primarySat: 45,
    accentHue: 200,
    accentSat: 40,
    overrides: {
      dark: {
        ...primaryOverrides("#00bba7", "#ffffff"),
        chart1: "#00bba7",
      },
      light: {
        ...primaryOverrides("#00bba7", "#ffffff"),
        chart1: "#00bba7",
      },
    },
  },
  {
    id: "midnight-azure",
    name: "Midnight Azure",
    description: "Deep blue & luminous",
    neutralHue: 222,
    neutralSat: 18,
    primaryHue: 224,
    primarySat: 80,
    accentHue: 210,
    accentSat: 65,
    overrides: {
      dark: {
        ...primaryOverrides("#174ad3", "#ffffff"),
        chart1: "#174ad3",
      },
      light: {
        ...primaryOverrides("#174ad3", "#ffffff"),
        chart1: "#174ad3",
      },
    },
  },
  {
    id: "graphite-studio",
    name: "Graphite Studio",
    description: "Graphite & violet",
    neutralHue: 255,
    neutralSat: 6,
    primaryHue: 262,
    primarySat: 50,
    accentHue: 270,
    accentSat: 40,
    overrides: {
      dark: {
        ...primaryOverrides("#663bb0", "#ffffff"),
        chart1: "#663bb0",
      },
      light: {
        ...primaryOverrides("#663bb0", "#ffffff"),
        chart1: "#663bb0",
      },
    },
  },
  {
    id: "deep-green",
    name: "Deep Green",
    description: "Deep green & natural",
    neutralHue: 140,
    neutralSat: 8,
    primaryHue: 142,
    primarySat: 40,
    accentHue: 95,
    accentSat: 35,
    overrides: {
      dark: {
        ...primaryOverrides("#025a35", "#ffffff"),
        chart1: "#025a35",
      },
      light: {
        ...primaryOverrides("#025a35", "#ffffff"),
        chart1: "#025a35",
      },
    },
  },
  {
    id: "forest-grove",
    name: "Forest Grove",
    description: "Calm & grounded",
    neutralHue: 140,
    neutralSat: 8,
    primaryHue: 142,
    primarySat: 40,
    accentHue: 95,
    accentSat: 35,
    overrides: {
      dark: {
        ...primaryOverrides("#477f0a", "#ffffff"),
        chart1: "#477f0a",
      },
      light: {
        ...primaryOverrides("#477f0a", "#ffffff"),
        chart1: "#477f0a",
      },
    },
  },
  {
    id: "emerald-study",
    name: "Emerald Study",
    description: "Focused & fresh",
    neutralHue: 170,
    neutralSat: 10,
    primaryHue: 162,
    primarySat: 55,
    accentHue: 180,
    accentSat: 45,
    overrides: {
      dark: {
        ...primaryOverrides("#00bc7d", "#ffffff"),
        chart1: "#00bc7d",
      },
      light: {
        ...primaryOverrides("#00bc7d", "#ffffff"),
        chart1: "#00bc7d",
      },
    },
  },
  {
    id: "royal-violet",
    name: "Royal Violet",
    description: "Bold & scholarly",
    neutralHue: 268,
    neutralSat: 10,
    primaryHue: 270,
    primarySat: 55,
    accentHue: 290,
    accentSat: 40,
    overrides: {
      dark: {
        ...primaryOverrides("#6a0dad", "#ffffff"),
        chart1: "#6a0dad",
      },
      light: {
        ...primaryOverrides("#6a0dad", "#ffffff"),
        chart1: "#6a0dad",
      },
    },
  },
  {
    id: "rosewood",
    name: "Rosewood",
    description: "Warm & refined",
    neutralHue: 350,
    neutralSat: 10,
    primaryHue: 350,
    primarySat: 42,
    accentHue: 20,
    accentSat: 45,
    overrides: {
      dark: {
        ...primaryOverrides("#d01e49", "#ffffff"),
        chart1: "#d01e49",
      },
      light: {
        ...primaryOverrides("#d01e49", "#ffffff"),
        chart1: "#d01e49",
      },
    },
  },
  {
    id: "warm-sand",
    name: "Warm Sand",
    description: "Soft & earthy",
    neutralHue: 38,
    neutralSat: 16,
    primaryHue: 32,
    primarySat: 50,
    accentHue: 20,
    accentSat: 40,
    overrides: {
      dark: {
        ...primaryOverrides("#996933", "#ffffff"),
        chart1: "#996933",
      },
      light: {
        ...primaryOverrides("#996933", "#ffffff"),
        chart1: "#996933",
      },
    },
  },
  {
    id: "paper-cream",
    name: "Paper Cream",
    description: "Light & airy",
    neutralHue: 46,
    neutralSat: 20,
    primaryHue: 24,
    primarySat: 35,
    accentHue: 40,
    accentSat: 35,
    overrides: {
      dark: {
        ...primaryOverrides("#996933", "#ffffff"),
        chart1: "#996933",
      },
      light: {
        ...primaryOverrides("#996933", "#ffffff"),
        chart1: "#996933",
      },
    },
  },
  {
    id: "slate",
    name: "Slate",
    description: "Cool & minimal",
    neutralHue: 216,
    neutralSat: 8,
    primaryHue: 216,
    primarySat: 22,
    accentHue: 200,
    accentSat: 20,
    overrides: {
      dark: {
        ...primaryOverrides("#8395af", "#ffffff"),
        chart1: "#8395af",
      },
      light: {
        ...primaryOverrides("#8395af", "#ffffff"),
        chart1: "#8395af",
      },
    },
  },
  {
    id: "nordic",
    name: "Nordic",
    description: "Crisp & Scandinavian",
    neutralHue: 198,
    neutralSat: 12,
    primaryHue: 195,
    primarySat: 38,
    accentHue: 170,
    accentSat: 30,
    overrides: {
      dark: {
        ...primaryOverrides("#3f798d", "#ffffff"),
        chart1: "#3f798d",
      },
      light: {
        ...primaryOverrides("#3f798d", "#ffffff"),
        chart1: "#3f798d",
      },
    },
  },
]

export function buildVariant(
  seed: ThemeSeed,
  mode: "light" | "dark",
  darkModeVariant: "normal" | "pure-black" = "normal"
): ThemeTokens {
  const dark = mode === "dark"
  const {
    neutralHue: nh,
    neutralSat: ns,
    primaryHue: ph,
    primarySat: ps,
    accentHue: ah,
    accentSat: as_,
  } = seed

  // Light mode: white text, darkening the primary until it passes (also keeps
  // the primary readable against the light background). Dark mode: auto-pick.
  const primary = dark
    ? solveSolid(ph, ps, 60, ph)
    : solveSolid(ph, ps, 46, ph, hslToHex(ph, 20, 98))
  const destructive = solveSolid(4, 72, dark ? 55 : 50, 4, "#ffffff")

  const secondary = hslToHex(nh, ns, dark ? 18 : 94)
  const muted = hslToHex(nh, ns, dark ? 16 : 95)
  const accent = hslToHex(ah, as_, dark ? 22 : 93)

  const tokens: ThemeTokens = {
    background: hslToHex(nh, ns, dark ? 8 : 98),
    foreground: hslToHex(nh, 8, dark ? 95 : 13),
    card: hslToHex(nh, ns, dark ? 11 : 100),
    cardForeground: hslToHex(nh, 8, dark ? 95 : 13),
    popover: hslToHex(nh, ns, dark ? 12 : 100),
    popoverForeground: hslToHex(nh, 8, dark ? 95 : 13),
    primary: primary.bg,
    primaryForeground: primary.fg,
    secondary,
    secondaryForeground: hslToHex(nh, 8, dark ? 92 : 18),
    muted,
    // checked against the darkest/lightest surface it can sit on (secondary)
    mutedForeground: fitText(nh, 8, dark ? 65 : 45, secondary, dark),
    accent,
    accentForeground: fitText(ah, 40, dark ? 90 : 24, accent, dark),
    destructive: destructive.bg,
    destructiveForeground: destructive.fg,
    border: hslToHex(nh, ns, dark ? 20 : 89),
    input: hslToHex(nh, ns, dark ? 20 : 89),
    ring: primary.bg,
    sidebar: hslToHex(nh, ns, dark ? 6 : 96),
    sidebarForeground: hslToHex(nh, 8, dark ? 95 : 13),
    sidebarPrimary: primary.bg,
    sidebarPrimaryForeground: primary.fg,
    sidebarAccent: hslToHex(nh, ns, dark ? 15 : 92),
    sidebarBorder: hslToHex(nh, ns, dark ? 18 : 88),
    sidebarRing: primary.bg,
    chart1: hslToHex(ph, 60, 55),
    chart2: hslToHex((ph + 40) % 360, 55, 55),
    chart3: hslToHex((ph + 80) % 360, 50, 50),
    chart4: hslToHex((ah + 20) % 360, 55, 60),
    chart5: hslToHex((ah + 160) % 360, 50, 55),
  }

  if (dark && darkModeVariant === "pure-black") {
    return { ...tokens, ...PURE_BLACK, ...seed.overrides?.dark }
  }

  return { ...tokens, ...seed.overrides?.[mode] }
}

export const THEMES: Record<ThemeName, ThemeDefinition> = THEME_SEEDS.reduce(
  (acc, seed) => {
    acc[seed.id] = {
      ...seed,
      light: buildVariant(seed, "light"),
      dark: buildVariant(seed, "dark"),
    }
    return acc
  },
  {} as Record<ThemeName, ThemeDefinition>
)

/** Lightweight metadata for theme cards — import this in UI, not the full THEMES map, where you only need swatch colors (spec #19). */
export const THEME_PREVIEWS: ThemePreviewMeta[] = THEME_SEEDS.map((seed) => {
  const t = THEMES[seed.id].light
  return {
    id: seed.id,
    name: seed.name,
    description: seed.description,
    preview: {
      background: t.background,
      foreground: t.foreground,
      primary: t.primary,
      card: t.card,
    },
  }
})

export const TOKEN_CSS_VAR_MAP: Record<keyof ThemeTokens, string> = {
  background: "--background",
  foreground: "--foreground",
  card: "--card",
  cardForeground: "--card-foreground",
  popover: "--popover",
  popoverForeground: "--popover-foreground",
  primary: "--primary",
  primaryForeground: "--primary-foreground",
  secondary: "--secondary",
  secondaryForeground: "--secondary-foreground",
  muted: "--muted",
  mutedForeground: "--muted-foreground",
  accent: "--accent",
  accentForeground: "--accent-foreground",
  destructive: "--destructive",
  destructiveForeground: "--destructive-foreground",
  border: "--border",
  input: "--input",
  ring: "--ring",
  sidebar: "--sidebar",
  sidebarForeground: "--sidebar-foreground",
  sidebarPrimary: "--sidebar-primary",
  sidebarPrimaryForeground: "--sidebar-primary-foreground",
  sidebarAccent: "--sidebar-accent",
  sidebarBorder: "--sidebar-border",
  sidebarRing: "--sidebar-ring",
  chart1: "--chart-1",
  chart2: "--chart-2",
  chart3: "--chart-3",
  chart4: "--chart-4",
  chart5: "--chart-5",
}

/** Dev helper: lists every theme/mode/pair below its contrast target. */
export function auditThemes(): {
  theme: ThemeName
  mode: "light" | "dark"
  pair: string
  ratio: number
  min: number
}[] {
  const pairs: [keyof ThemeTokens, keyof ThemeTokens, number][] = [
    ["foreground", "background", AA],
    ["cardForeground", "card", AA],
    ["popoverForeground", "popover", AA],
    ["primaryForeground", "primary", AA],
    ["secondaryForeground", "secondary", AA],
    ["mutedForeground", "muted", AA],
    ["mutedForeground", "background", AA],
    ["accentForeground", "accent", AA],
    ["destructiveForeground", "destructive", AA],
    ["sidebarForeground", "sidebar", AA],
    ["sidebarPrimaryForeground", "sidebarPrimary", AA],
    ["primary", "background", 3],
  ]
  const out: ReturnType<typeof auditThemes> = []
  for (const seed of THEME_SEEDS) {
    for (const mode of ["light", "dark"] as const) {
      const t = THEMES[seed.id][mode]
      for (const [fg, bg, min] of pairs) {
        const ratio = contrastRatio(t[fg], t[bg])
        if (ratio < min) {
          out.push({
            theme: seed.id,
            mode,
            pair: `${fg} on ${bg}`,
            ratio: Math.round(ratio * 100) / 100,
            min,
          })
        }
      }
    }
  }
  return out
}
