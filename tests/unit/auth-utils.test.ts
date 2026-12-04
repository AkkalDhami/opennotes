import { describe, expect, it } from "vitest"

import { getOAuthEmailStatus } from "@/features/auth/auth.utils"

describe("getOAuthEmailStatus", () => {
  it("normalizes the admin email and trusts it as verified", () => {
    expect(
      getOAuthEmailStatus("  Admin@Example.com ", false, "admin@example.com")
    ).toEqual({
      email: "admin@example.com",
      isAdminEmail: true,
      emailVerified: true,
    })
  })

  it("keeps a non-admin email unverified when the provider does not verify it", () => {
    expect(
      getOAuthEmailStatus("student@example.com", false, "admin@example.com")
    ).toEqual({
      email: "student@example.com",
      isAdminEmail: false,
      emailVerified: false,
    })
  })

  it("preserves provider verification for non-admin emails", () => {
    expect(
      getOAuthEmailStatus("student@example.com", true, "admin@example.com")
    ).toEqual({
      email: "student@example.com",
      isAdminEmail: false,
      emailVerified: true,
    })
  })
})
