import "server-only"

import { db, notes, users } from "@/db"
import { eq, sql } from "drizzle-orm"
import { PublicNote } from "@/types/note"
import { getCurrentUser } from "@/lib/auth/get-current-user"

const DEFAULT_LIMIT = 12

export async function getTrendingNotes(
  limit = DEFAULT_LIMIT
): Promise<PublicNote[]> {
  try {
    const user = await getCurrentUser()

    const rows = await db
      .select({
        id: notes.id,
        slug: notes.slug,
        title: notes.title,
        description: notes.description,
        subject: notes.subject,
        category: notes.category,
        educationLevel: notes.educationLevel,
        course: notes.course,
        grade: notes.grade,
        topic: notes.topic,
        academicYear: notes.academicYear,
        fileSizeBytes: notes.fileSizeBytes,
        pageCount: notes.pageCount,
        downloadCount: notes.downloadCount,
        publishedAt: notes.publishedAt,
        lastModifiedAt: notes.updatedAt,
        createdAt: notes.createdAt,
        tags: notes.tags,
        contributorId: users.id,
        contributorName: users.name,
        contributorUsername: users.username,
        contributorAvatarUrl: users.avatarUrl,
        sourceType: notes.sourceType,
        sourceUrl: notes.sourceUrl,
        originalAuthor: notes.originalAuthor,
        viewCount: notes.viewCount,

        isBookmarked: user
          ? sql<boolean>`EXISTS (
          SELECT 1
          FROM bookmarks b
          WHERE b.note_id = ${notes.id}
            AND b.user_id = ${user.id}
        )`
          : sql<boolean>`false`,
      })
      .from(notes)
      .innerJoin(users, eq(notes.contributorId, users.id))
      .where(eq(notes.status, "PUBLISHED"))
      .orderBy(
        sql`
          (
            LOG(GREATEST(${notes.downloadCount}, 1) + 1) * 2
            +
            CASE
              WHEN ${notes.publishedAt} >= NOW() - INTERVAL '7 days'
                THEN 3
              WHEN ${notes.publishedAt} >= NOW() - INTERVAL '30 days'
                THEN 1
              ELSE 0
            END
          ) DESC
        `
      )
      .limit(limit)

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      subject: row.subject,
      grade: row.grade,
      educationLevel: row.educationLevel as PublicNote["educationLevel"],
      course: row.course,
      topic: row.topic,
      academicYear: row.academicYear,
      tags: row.tags ?? [],

      fileType: "PDF",
      pageCount: row.pageCount,
      fileSizeBytes: row.fileSizeBytes,
      downloadCount: row.downloadCount,
      viewCount: row.viewCount,
      isBookmarked: row.isBookmarked,

      publishedAt: row.publishedAt ? new Date(row.publishedAt) : new Date(),
      lastModifiedAt: row.lastModifiedAt ? new Date(row.lastModifiedAt) : null,
      originalAuthor: row.originalAuthor,
      sourceType: row.sourceType,
      sourceUrl: row.sourceUrl,
      contributor: {
        id: row.contributorId,
        name: row.contributorName,
        username: row.contributorUsername,
        avatarUrl: row.contributorAvatarUrl,
      },
    }))
  } catch (error) {
    console.error(error)
    return []
  }
}
