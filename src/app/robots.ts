import { absoluteUrl } from "@/lib/seo"
import { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/dashboard/",
          "/signin",
          "/upload",
          "/profile/",
          "/api/",
        ],
      },
    ],

    sitemap: absoluteUrl("/sitemap.xml"),
  }
}
