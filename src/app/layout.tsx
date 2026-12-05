import "./styles/globals.css"
import { GeistSerif } from "geist/font/serif/variable"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { cn } from "@/lib/utils"
import { SessionProvider } from "@/components/providers/session-provider"
import { Toaster } from "react-hot-toast"
import { TooltipProvider } from "@/components/ui/tooltip"
import { DialogProvider } from "@/components/providers/dialog-provider"
import { GlobalShortcutsProvider } from "@/components/providers/global-shortcuts"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import type { Metadata } from "next"
import { APP_NAME, SITE_URL } from "@/constants/app.constants"
import {
  CREATOR_NAME,
  CREATOR_URL,
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  INDEXABLE_ROBOTS,
  SITE_JSON_LD,
  absoluteUrl,
} from "@/lib/seo"
import { ThemeScript } from "@/components/providers/theme-script"
import { AppearanceProvider } from "@/components/providers/appearance-provider"
import { alexBrush, FONT_VARIABLES } from "@/lib/appearance/fonts"

const siteJsonLd = JSON.stringify(SITE_JSON_LD).replace(/</g, "\\u003c")

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${APP_NAME}`,
  },

  description: DEFAULT_DESCRIPTION,

  applicationName: APP_NAME,

  keywords: DEFAULT_KEYWORDS,

  authors: [
    {
      name: CREATOR_NAME,
      url: CREATOR_URL,
    },
  ],

  creator: CREATOR_NAME,
  publisher: APP_NAME,

  category: "Education",
  referrer: "strict-origin-when-cross-origin",

  openGraph: {
    type: "website",
    siteName: APP_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    locale: "en_US",
    images: [
      {
        url: absoluteUrl(DEFAULT_OG_IMAGE),
        width: 1200,
        height: 630,
        alt: `${APP_NAME} by ${CREATOR_NAME} — Educational notes and PDFs`,
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [absoluteUrl(DEFAULT_OG_IMAGE)],
  },

  robots: INDEXABLE_ROBOTS,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        FONT_VARIABLES,
        GeistSerif.variable,
        alexBrush.variable,
        "selection:bg-primary/10 selection:text-primary"
      )}
    >
      <head>
        <ThemeScript />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: siteJsonLd }}
        />
      </head>
      <body>
        <ThemeProvider
          enableSystem
          disableTransitionOnChange
          enableColorScheme
          storageKey="opennotes-theme"
          defaultTheme="system"
          attribute="class"
        >
          <AppearanceProvider>
            <GlobalShortcutsProvider>
              <Analytics />
              <SpeedInsights />
              <DialogProvider />
              <Toaster />
              <SessionProvider>
                <TooltipProvider>{children}</TooltipProvider>
              </SessionProvider>
            </GlobalShortcutsProvider>
          </AppearanceProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
