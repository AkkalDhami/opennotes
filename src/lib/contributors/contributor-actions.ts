"use server"

import { revalidatePath } from "next/cache"

import {
  ContributorProfileFormValues,
  contributorProfileSchema,
  updateContributorProfileSchema,
  type UpdateContributorProfileInput,
} from "@/validations/contributor"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { contributorProfiles, db, users } from "@/db"
import { and, eq } from "drizzle-orm"

export type SaveContributorProfileResult =
  | { ok: true; username: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> }

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> }

const emptyToNull = (value: string) => (value.trim() ? value.trim() : null)

export async function saveContributorProfile(
  input: ContributorProfileFormValues
): Promise<SaveContributorProfileResult> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: "You must be signed in" }

  const parsed = contributorProfileSchema.safeParse(input)
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const issue of parsed.error.issues) {
      fieldErrors[issue.path.join(".")] ||= issue.message
    }
    return { ok: false, error: "Some fields need attention", fieldErrors }
  }

  const data = parsed.data
  const values = {
    type: data.type,
    bio: emptyToNull(data.bio),
    institutionName: emptyToNull(data.institutionName),
    institutionType: data.institutionType || null,
    department: emptyToNull(data.department),
    program: emptyToNull(data.program),
    designation: emptyToNull(data.designation),
    socialLinks: data.socialLinks, // [{ platform, url }]
  }

  try {
    await db
      .insert(contributorProfiles)
      .values({ userId: user.id, ...values })
      .onConflictDoUpdate({
        target: contributorProfiles.userId,
        set: { ...values, updatedAt: new Date() },
      })
  } catch {
    // Never leak database errors to the client.
    return {
      ok: false,
      error: "We couldn't save your profile. Please try again.",
    }
  }

  revalidatePath(`/contributors/${user.username}`)
  revalidatePath("/contributors")
  revalidatePath("/profile/profile")

  return { ok: true, username: user.username }
}

/**
 * Updates the current user's contributor profile.
 *
 * Authorization is enforced entirely server-side (spec sections 3, 29):
 *   1. Require an authenticated session.
 *   2. Require that the session user owns the target contributor profile.
 * Never trust a client-supplied contributorId/userId for the ownership
 * check — always resolve the target profile's owner server-side first.
 */
export async function updateContributorProfile(
  contributorId: string,
  input: UpdateContributorProfileInput
): Promise<ActionResult<{ username: string }>> {
  // 1. Require auth.
  const user = await getCurrentUser()

  if (!user) {
    return { ok: false, error: "You must be signed in" }
  }

  // 2. Validate input shape/content before touching the DB.
  const parsed = updateContributorProfileSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      error: "Some fields need attention",
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  // 3. Resolve the target profile, its owner, and verify ownership server-side.
  const [existing] = await db
    .select({
      userId: contributorProfiles.userId,
      username: users.username,
    })
    .from(contributorProfiles)
    .innerJoin(users, eq(users.id, contributorProfiles.userId))
    .where(eq(contributorProfiles.id, contributorId))
    .limit(1)

  if (!existing) {
    return { ok: false, error: "Contributor profile not found" }
  }

  if (user.id !== existing.userId) {
    return { ok: false, error: "You are not authorized to edit this profile" }
  }

  // 4. Persist the validated update. Keep the owner predicate as a second
  // authorization check in case profile ownership changes after step 3.
  const [updated] = await db
    .update(contributorProfiles)
    .set({
      bio: parsed.data.bio || null,
      type: parsed.data.type,
      institutionName: parsed.data.institutionName || null,
      institutionType: parsed.data.institutionType || null,
      department: parsed.data.department || null,
      program: parsed.data.program || null,
      designation: parsed.data.designation || null,
      socialLinks: parsed.data.socialLinks,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(contributorProfiles.id, contributorId),
        eq(contributorProfiles.userId, user.id)
      )
    )
    .returning({ id: contributorProfiles.id })

  if (!updated) {
    return { ok: false, error: "Contributor profile not found" }
  }

  // 5. Refresh pages that display the updated profile.
  revalidatePath(`/contributors/${existing.username}`)
  revalidatePath("/contributors")
  revalidatePath("/profile/profile")

  return { ok: true, data: { username: existing.username } }
}
