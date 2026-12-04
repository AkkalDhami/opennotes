import { afterEach, describe, expect, it, vi } from "vitest"

import { getApproximateIpLocation } from "@/utils/get-approximate-ip-location"

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("getApproximateIpLocation", () => {
  it("formats the Vercel city and country as an approximate location", () => {
    vi.stubEnv("VERCEL", "1")

    const headers = new Headers({
      "x-vercel-ip-city": "Kathmandu%20Valley",
      "x-vercel-ip-country": "np",
    })

    expect(getApproximateIpLocation(headers)).toBe(
      "Kathmandu Valley, Nepal (approx.)"
    )
  })

  it("returns null when the request is not running on Vercel", () => {
    vi.stubEnv("VERCEL", "")

    const headers = new Headers({
      "x-vercel-ip-city": "Kathmandu",
      "x-vercel-ip-country": "NP",
    })

    expect(getApproximateIpLocation(headers)).toBeNull()
  })

  it("returns null when Vercel does not provide a location", () => {
    vi.stubEnv("VERCEL", "1")

    expect(getApproximateIpLocation(new Headers())).toBeNull()
  })
})
