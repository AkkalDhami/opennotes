import { randomUUID } from "node:crypto"
import { NextResponse } from "next/server"

import { getCurrentUser } from "@/lib/auth/get-current-user"
import { checkRateLimit, RATE_LIMITS } from "@/lib/custom-rate-limiter"
import { env } from "@/configs/env"
import imagekitClient from "@/configs/imagekit"
import { NOTES_IMAGEKIT_FOLDER } from "@/constants/notes.constants"

export async function POST() {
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

  return NextResponse.json(
    {
      ...imagekitClient.helper.getAuthenticationParameters(
        undefined,
        Math.floor(Date.now() / 1000) + 5 * 60
      ),
      publicKey: env.IMAGEKIT_PUBLIC_KEY,
      folder: NOTES_IMAGEKIT_FOLDER(user.username, user.id),
      fileName: `note-${randomUUID()}.pdf`,
    },
    { headers: { "Cache-Control": "no-store" } }
  )
}
