"use server"

import { revalidatePath } from "next/cache"
import { eq } from "drizzle-orm"
import { z } from "zod"

import { db, users } from "@/db"
import { requireAdmin } from "@/lib/auth/require-admin"
import type { UserRole } from "@/lib/admin/users"

const updateUserRoleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["USER", "MODERATOR", "ADMIN"]),
})

export type UpdateUserRoleResult =
  { success: true; message: string } | { success: false; error: string }

export async function updateAdminUserRole(
  input: unknown
): Promise<UpdateUserRoleResult> {
  const parsed = updateUserRoleSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, error: "Choose a valid user role." }
  }

  const admin = await requireAdmin()
  const { userId, role } = parsed.data

  if (userId === admin.id && role !== "ADMIN") {
    return { success: false, error: "You can't remove your own admin access." }
  }

  const result = await db.transaction(async (tx) => {
    const admins = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.role, "ADMIN"))
      .for("update")

    const [target] = await tx
      .select({ id: users.id, username: users.username, role: users.role })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)
      .for("update")

    if (!target) return { status: "missing" as const }
    if (target.role === role) {
      return { status: "unchanged" as const, username: target.username }
    }

    if (target.role === "ADMIN" && role !== "ADMIN" && admins.length <= 1) {
      return { status: "last-admin" as const }
    }

    await tx.update(users).set({ role }).where(eq(users.id, userId))

    return { status: "updated" as const, username: target.username }
  })

  if (result.status === "missing") {
    return { success: false, error: "That user no longer exists." }
  }
  if (result.status === "last-admin") {
    return {
      success: false,
      error: "The platform must keep at least one administrator.",
    }
  }
  if (result.status === "unchanged") {
    return { success: true, message: "No role changes were needed." }
  }

  const roleLabel: Record<UserRole, string> = {
    USER: "User",
    MODERATOR: "Moderator",
    ADMIN: "Admin",
  }
  revalidatePath("/admin/users")
  revalidatePath(`/admin/users/${result.username}`)

  return {
    success: true,
    message: `Role updated to ${roleLabel[role]}.`,
  }
}
