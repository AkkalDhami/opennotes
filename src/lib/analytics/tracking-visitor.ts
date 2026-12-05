import { randomUUID } from "node:crypto"
import { NextResponse, type NextRequest } from "next/server"

const VISITOR_COOKIE = "opennotes_visitor"
const VISITOR_COOKIE_MAX_AGE = 60 * 60 * 24 * 365
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export interface TrackingVisitor {
  id: string
  shouldSetCookie: boolean
}

export function getTrackingVisitor(request: NextRequest): TrackingVisitor {
  const cookieValue = request.cookies.get(VISITOR_COOKIE)?.value

  if (cookieValue && UUID_PATTERN.test(cookieValue)) {
    return { id: cookieValue, shouldSetCookie: false }
  }

  return { id: randomUUID(), shouldSetCookie: true }
}

export function setTrackingVisitorCookie(
  response: NextResponse,
  visitor: TrackingVisitor
): NextResponse {
  if (visitor.shouldSetCookie) {
    response.cookies.set(VISITOR_COOKIE, visitor.id, {
      httpOnly: true,
      maxAge: VISITOR_COOKIE_MAX_AGE,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    })
  }

  return response
}
