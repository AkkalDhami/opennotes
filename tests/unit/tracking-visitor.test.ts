import { NextRequest, NextResponse } from "next/server"
import { describe, expect, it } from "vitest"

import {
  getTrackingVisitor,
  setTrackingVisitorCookie,
} from "@/lib/analytics/tracking-visitor"

const visitorId = "11111111-1111-4111-8111-111111111111"

describe("tracking visitor", () => {
  it("creates and sets an opaque visitor cookie for a first request", () => {
    const request = new NextRequest("https://notes.example/api/track")
    const visitor = getTrackingVisitor(request)

    expect(visitor.shouldSetCookie).toBe(true)
    expect(visitor.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    )

    const response = setTrackingVisitorCookie(
      NextResponse.json({ success: true }),
      visitor
    )
    const cookie = response.cookies.get("opennotes_visitor")

    expect(cookie?.value).toBe(visitor.id)
    expect(cookie?.httpOnly).toBe(true)
    expect(cookie?.sameSite).toBe("lax")
  })

  it("reuses an existing visitor cookie across requests", () => {
    const request = new NextRequest("https://notes.example/api/track", {
      headers: { cookie: `opennotes_visitor=${visitorId}` },
    })

    expect(getTrackingVisitor(request)).toEqual({
      id: visitorId,
      shouldSetCookie: false,
    })
  })
})
