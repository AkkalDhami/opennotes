import { describe, expect, it } from "vitest"

import {
  ACTIVITY_YEARS,
  DEFAULT_ACTIVITY_YEAR,
  parseActivityYear,
} from "@/constants/activity.constants"

describe("parseActivityYear", () => {
  it("allows only the supported activity years", () => {
    expect(ACTIVITY_YEARS).toEqual([2026, 2027])
    expect(parseActivityYear("2026")).toBe(2026)
    expect(parseActivityYear(["2027", "2026"])).toBe(2027)
  })

  it("uses the default year for missing or unsupported values", () => {
    expect(parseActivityYear(undefined)).toBe(DEFAULT_ACTIVITY_YEAR)
    expect(parseActivityYear("2025")).toBe(DEFAULT_ACTIVITY_YEAR)
    expect(parseActivityYear(["invalid"])).toBe(DEFAULT_ACTIVITY_YEAR)
  })
})
