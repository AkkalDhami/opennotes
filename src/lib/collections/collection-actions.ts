"use server"

import { and, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { collections, collectionSaves } from "@/db"
import { getCurrentUser } from "@/lib/auth/get-current-user"

export async function toggleSaveCollection(collectionId: string) {
  const user = await getCurrentUser()
  if (!user)
    return {
      ok: false as const,
      reason: "unauthenticated" as const,
    }

  // Check if input is a valid UUID to avoid Postgres casting error when querying the slug field
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      collectionId
    )

  const [c] = await db
    .select({ id: collections.id })
    .from(collections)
    .where(
      and(
        isUuid
          ? eq(collections.id, collectionId)
          : eq(collections.slug, collectionId),
        eq(collections.visibility, "PUBLIC")
      )
    )
    .limit(1)

  if (!c)
    return {
      ok: false as const,
      reason: "not_found" as const,
      message: "Collection not found",
    }

  const key = and(
    eq(collectionSaves.userId, user.id),
    eq(collectionSaves.collectionId, c.id)
  )
  const [existing] = await db.select().from(collectionSaves).where(key).limit(1)
  if (existing) {
    await db.delete(collectionSaves).where(key)
    revalidatePath("/profile/saved-collections")
    revalidatePath("/collections")
    revalidatePath("/collections/[slug]", "page")
    return { ok: true as const, saved: false }
  }
  await db
    .insert(collectionSaves)
    .values({ userId: user.id, collectionId: c.id })
    .onConflictDoNothing()
  revalidatePath("/profile/saved-collections")
  revalidatePath("/collections")
  revalidatePath("/collections/[slug]", "page")
  return { ok: true as const, saved: true }
}
