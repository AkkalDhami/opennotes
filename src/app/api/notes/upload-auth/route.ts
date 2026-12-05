import { randomBytes } from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"

import { getCurrentUser } from "@/lib/auth/get-current-user"
import { checkRateLimit, RATE_LIMITS } from "@/lib/custom-rate-limiter"
import { env } from "@/configs/env"
import imagekitClient from "@/configs/imagekit"
import {
  NOTE_TITLE_MAX_LENGTH,
  NOTE_TITLE_MIN_LENGTH,
  NOTES_IMAGEKIT_FOLDER,
} from "@/constants/notes.constants"
import { slugify } from "@/utils/slug"

const UploadAuthRequestSchema = z.object({
  title: z
    .string()
    .trim()
    .min(NOTE_TITLE_MIN_LENGTH)
    .max(NOTE_TITLE_MAX_LENGTH),
})

export async function POST(request: Request) {
  let user: Awaited<ReturnType<typeof getCurrentUser>>

  try {
    user = await getCurrentUser()
  } catch (error) {
    console.error("[POST /api/notes/upload-auth] Auth error:", error)
    return NextResponse.json(
      { success: false, message: "You must be signed in to contribute notes." },
      { status: 401 }
    )
  }

  if (!user) {
    return NextResponse.json(
      { success: false, message: "You must be signed in to contribute notes." },
      { status: 401 }
    )
  }

  if (!env.IMAGEKIT_PUBLIC_KEY) {
    console.error(
      "[POST /api/notes/upload-auth] ImageKit public key is missing."
    )
    return NextResponse.json(
      { success: false, message: "File uploads are temporarily unavailable." },
      { status: 503 }
    )
  }

  const limit = checkRateLimit(
    `upload-auth:user:${user.id}`,
    RATE_LIMITS.upload
  )
  if (!limit.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: "You've reached the upload limit. Please try again later.",
      },
      { status: 429 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, message: "A valid note title is required." },
      { status: 400 }
    )
  }

  const parsedBody = UploadAuthRequestSchema.safeParse(body)
  if (!parsedBody.success) {
    return NextResponse.json(
      { success: false, message: "A valid note title is required." },
      { status: 400 }
    )
  }

  return NextResponse.json(
    {
      ...imagekitClient.helper.getAuthenticationParameters(
        undefined,
        Math.floor(Date.now() / 1000) + 5 * 60
      ),
      publicKey: env.IMAGEKIT_PUBLIC_KEY,
      folder: NOTES_IMAGEKIT_FOLDER(user.username, user.id),
      fileName: `${slugify(parsedBody.data.title)}-${randomBytes(4).toString("hex")}.pdf`,
    },
    { headers: { "Cache-Control": "no-store" } }
  )
}
