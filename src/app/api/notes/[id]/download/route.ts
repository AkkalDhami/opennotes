import { NextRequest, NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

import { db, notes } from "@/db"
import { generateHashDownloader } from "@/helpers/token.helper"
import { recordNoteDownload } from "@/lib/analytics/note-engagement"
import {
  getTrackingVisitor,
  setTrackingVisitorCookie,
} from "@/lib/analytics/tracking-visitor"
import {
  checkRateLimit,
  getClientIP,
  RATE_LIMITS,
} from "@/lib/custom-rate-limiter"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { resolveNoteFileUrl } from "@/lib/notes/file-url"
import { syncContributorAchievements } from "@/lib/contributors/sync"

async function syncContributorAfterEngagement(contributorId: string) {
  try {
    await syncContributorAchievements(contributorId)
  } catch (error) {
    console.error(
      "Failed to sync contributor stats after note download:",
      error
    )
  }
}

type DownloadMode = "file" | "url"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const ip = getClientIP(request)

    const user = await getCurrentUser()

    const key = user ? `download:user:${user.id}` : `download:ip:${ip}`

    const rateLimit = checkRateLimit(key, RATE_LIMITS.download)

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit": RATE_LIMITS.download.maxRequests.toString(),
            "X-RateLimit-Remaining": rateLimit.remaining.toString(),
            "X-RateLimit-Reset": (
              Date.now() + RATE_LIMITS.download.windowMs
            ).toString(),
            "Retry-After": String(
              Math.ceil((rateLimit.resetTime - Date.now()) / 1000)
            ),
          },
        }
      )
    }

    const { id } = await params
    const visitor = getTrackingVisitor(request)

    const { searchParams } = new URL(request.url)
    const mode = (searchParams.get("mode") ?? "file") as DownloadMode

    if (mode !== "file" && mode !== "url") {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid mode. Use "file" or "url".',
        },
        { status: 400 }
      )
    }

    const [note] = await db
      .select({
        slug: notes.slug,
        fileKey: notes.fileKey,
      })
      .from(notes)
      .where(and(eq(notes.id, id), eq(notes.status, "PUBLISHED")))
      .limit(1)

    if (!note) {
      return NextResponse.json(
        {
          success: false,
          message: "Note not found.",
        },
        { status: 404 }
      )
    }

    const fileUrl = await resolveNoteFileUrl(note.fileKey)

    // Return the URL instead of downloading the file.
    if (mode === "url") {
      const result = await recordNoteDownload(
        id,
        generateHashDownloader(visitor.id)
      )

      if (!result) {
        return NextResponse.json(
          { success: false, message: "Note not found." },
          { status: 404 }
        )
      }

      if (result.isNewEvent) {
        revalidatePath(`/notes/${result.slug}`)
        await syncContributorAfterEngagement(result.contributorId)
      }

      return setTrackingVisitorCookie(
        NextResponse.json({
          success: true,
          url: fileUrl,
          fileName: `${note.slug}.pdf`,
        }),
        visitor
      )
    }

    // Fetch and stream the actual file.
    const response = await fetch(
      fileUrl + `?ik-sdk-version=javascript-1.4.3&ik-sdk-platform=web`
    )

    if (!response.ok || !response.body) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to fetch note file.",
        },
        { status: 500 }
      )
    }

    const result = await recordNoteDownload(
      id,
      generateHashDownloader(visitor.id)
    )

    if (!result) {
      await response.body.cancel()
      return NextResponse.json(
        { success: false, message: "Note not found." },
        { status: 404 }
      )
    }

    if (result.isNewEvent) {
      revalidatePath(`/notes/${result.slug}`)
      await syncContributorAfterEngagement(result.contributorId)
    }

    const contentType =
      response.headers.get("content-type") ?? "application/pdf"

    const fileName = `${note.slug}.pdf`

    return setTrackingVisitorCookie(
      new NextResponse(response.body, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Content-Disposition": `attachment; filename="${fileName}"`,
          "Cache-Control": "private, no-store",
        },
      }),
      visitor
    )
  } catch (error) {
    console.error("[GET /api/notes/[id]/download]", error)

    return NextResponse.json(
      {
        success: false,
        message: "Unable to download note.",
      },
      { status: 500 }
    )
  }
}
