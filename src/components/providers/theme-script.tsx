/**
 * Renders a synchronous, render-blocking <script> in <head> (before
 * hydration) that restores the persisted next-themes mode with the Zustand
 * preferences as a fallback, then applies `data-theme` / `data-mode` / the CSS
 * custom properties for radius + font onto <html> — the same technique
 * next-themes / shadcn use to avoid a flash of the wrong theme (spec #11).
 *
 * Mount this once in the root layout, as early as possible in <head>:
 *
 *   <html suppressHydrationWarning>
 *     <head>
 *       <ThemeScript />
 *     </head>
 *     <body className={FONT_VARIABLES}>{children}</body>
 *   </html>
 *
 * `suppressHydrationWarning` on <html> is required because this script
 * mutates attributes on the server-rendered <html> node before React
 * hydrates it.
 */
export function ThemeScript() {
  const script = `
(function () {
  try {
    var PREFERENCES_STORAGE_KEY = "opennotes-preferences";
    var MODE_STORAGE_KEY = "opennotes-theme";
    var raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    var prefs = raw ? JSON.parse(raw).state : null;

    var storedMode = localStorage.getItem(MODE_STORAGE_KEY);
    var preferredMode = prefs && prefs.mode;
    var hasStoredMode = storedMode === "light" || storedMode === "dark" || storedMode === "system";
    var hasPreferredMode = preferredMode === "light" || preferredMode === "dark" || preferredMode === "system";
    var mode = hasStoredMode ? storedMode : (hasPreferredMode ? preferredMode : "system");

    if (!hasStoredMode) {
      try { localStorage.setItem(MODE_STORAGE_KEY, mode); } catch (e) {}
    }

    var theme = (prefs && prefs.theme) || "incognito";
    var darkModeVariant = (prefs && prefs.darkModeVariant) || "normal";
    var radius = (prefs && prefs.radius) || "default";

    var systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var effectiveMode = mode === "system" ? (systemDark ? "dark" : "light") : mode;

    var root = document.documentElement;
    root.setAttribute("data-theme", theme);
    root.setAttribute("data-mode", effectiveMode);
    if (effectiveMode === "dark") {
      root.setAttribute("data-dark-variant", darkModeVariant);
    } else {
      root.removeAttribute("data-dark-variant");
    }
    root.style.colorScheme = effectiveMode;
    root.classList.toggle("dark", effectiveMode === "dark");

    var radiusRem = { none: 0, compact: 0.375, default: 0.5, rounded: 0.75 }[radius];
    if (typeof radiusRem === "number") {
      root.style.setProperty("--radius", radiusRem + "rem");
    }
  } catch (e) {
    // localStorage unavailable (SSR edge cases, privacy mode) — fall back
    // to the default theme already baked into globals.css / themes.css.
  }
})();
`.trim()
  return <script dangerouslySetInnerHTML={{ __html: script }} />
}
