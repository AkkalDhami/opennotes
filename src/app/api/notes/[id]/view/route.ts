import { NextRequest, NextResponse } from "next/server"
import { revalidatePath } from "next/cache"

import { generateHashViewer } from "@/helpers/token.helper"
import { recordNoteView } from "@/lib/analytics/note-engagement"
import { syncContributorAchievements } from "@/lib/contributors/sync"
import {
  getTrackingVisitor,
  setTrackingVisitorCookie,
} from "@/lib/analytics/tracking-visitor"

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const visitor = getTrackingVisitor(request)
    const result = await recordNoteView(id, generateHashViewer(visitor.id))

    if (!result) {
      return NextResponse.json(
        {
          success: false,
          message: "Note not found.",
        },
        { status: 404 }
      )
    }

    if (result.isNewEvent) {
      revalidatePath(`/notes/${result.slug}`)
      try {
        await syncContributorAchievements(result.contributorId)
      } catch (error) {
        console.error(
          "Failed to sync contributor stats after note view:",
          error
        )
      }
    }

    return setTrackingVisitorCookie(
      NextResponse.json({
        success: true,
        isNewView: result.isNewEvent,
      }),
      visitor
    )
  } catch (error) {
    console.error("Failed to record note view:", error)

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong.",
      },
      { status: 500 }
    )
  }
}
