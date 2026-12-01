import { APP_NAME } from "@/constants/app.constants"
import { DEFAULT_DESCRIPTION } from "@/lib/seo"

export default function manifest() {
  return {
    name: `${APP_NAME} — Educational Notes & PDFs`,
    short_name: APP_NAME,
    description: DEFAULT_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0f172a",
    orientation: "portrait-primary",
    scope: "/",
    lang: "en-US",
    categories: ["education", "productivity", "books"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
    screenshots: [
      {
        src: "/og-image.png",
        sizes: "1200x630",
        type: "image/png",
        form_factor: "wide",
        label: "OpenNotes home page showing educational notes",
      },
    ],
    shortcuts: [
      {
        name: "Browse Notes",
        short_name: "Notes",
        description: "Browse educational notes and PDFs",
        url: "/notes",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "My Dashboard",
        short_name: "Dashboard",
        description: "View your personal dashboard",
        url: "/profile/dashboard",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Share Notes",
        short_name: "Contribute",
        description: "Share your notes with the community",
        url: "/profile/contribute",
        icons: [{ src: "/icon-192.png", sizes: "192x192" }],
      },
    ],
    related_applications: [],
    prefer_related_applications: false,
  }
}
