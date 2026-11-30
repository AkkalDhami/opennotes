import { createHash } from "node:crypto"

import { and, desc, eq, inArray, ne, or, sql } from "drizzle-orm"

import { collectionNotes, collections, db, notes, users } from "@/db/index"

type CollectionVisibility = "PRIVATE" | "PUBLIC"
type NoteKind = "all" | "published" | "private"
type PrivateNoteStatus = "DRAFT" | "PENDING_REVIEW" | "REJECTED"

type DbTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

interface PrivateNoteTemplate {
  slug: string
  title: string
  description: string
  status: PrivateNoteStatus
}

interface CollectionTemplate {
  slug: string
  name: string
  description: string
  visibility: CollectionVisibility
  parentSlug: string | null
  noteKind: NoteKind
}

const COLLECTION_TEMPLATES: CollectionTemplate[] = [
  {
    slug: "test-public-study-library",
    name: "Test Public Study Library",
    description:
      "Dummy public collection for testing discovery, sharing, and collection cards.",
    visibility: "PUBLIC",
    parentSlug: null,
    noteKind: "published",
  },
  {
    slug: "test-public-algorithms",
    name: "Algorithms & Data Structures",
    description: "Public subcollection for algorithm and data-structure notes.",
    visibility: "PUBLIC",
    parentSlug: "test-public-study-library",
    noteKind: "published",
  },
  {
    slug: "test-public-databases",
    name: "Database Systems",
    description: "Public subcollection for database and SQL revision notes.",
    visibility: "PUBLIC",
    parentSlug: "test-public-study-library",
    noteKind: "published",
  },
  {
    slug: "test-private-study-library",
    name: "Test Private Study Library",
    description:
      "Dummy private collection for testing private notes and storage usage.",
    visibility: "PRIVATE",
    parentSlug: null,
    noteKind: "private",
  },
  {
    slug: "test-private-exam-prep",
    name: "Exam Prep",
    description:
      "Private subcollection for unpublished exam preparation notes.",
    visibility: "PRIVATE",
    parentSlug: "test-private-study-library",
    noteKind: "private",
  },
  {
    slug: "test-private-drafts",
    name: "Draft Notes",
    description: "Private subcollection for drafts and work in progress.",
    visibility: "PRIVATE",
    parentSlug: "test-private-study-library",
    noteKind: "private",
  },
  {
    slug: "test-mixed-collection",
    name: "Test Mixed Collection",
    description:
      "Dummy private collection containing published and unpublished notes.",
    visibility: "PRIVATE",
    parentSlug: null,
    noteKind: "all",
  },
]

const PRIVATE_NOTE_TEMPLATES: PrivateNoteTemplate[] = [
  {
    slug: "test-private-storage-draft",
    title: "Test Private Storage — Draft",
    description:
      "Seeded draft PDF for testing private storage and draft collection views.",
    status: "DRAFT",
  },
  {
    slug: "test-private-storage-review",
    title: "Test Private Storage — Pending Review",
    description:
      "Seeded pending-review PDF for testing private storage and moderation views.",
    status: "PENDING_REVIEW",
  },
  {
    slug: "test-private-storage-rejected",
    title: "Test Private Storage — Rejected",
    description:
      "Seeded rejected PDF for testing private storage and rejection states.",
    status: "REJECTED",
  },
]

async function seedPrivateNotes(tx: DbTransaction, userId: string) {
  let sourceNotes = await tx
    .select({
      fileKey: notes.fileKey,
      fileHash: notes.fileHash,
      fileSizeBytes: notes.fileSizeBytes,
      pageCount: notes.pageCount,
      subject: notes.subject,
      category: notes.category,
      sourceType: notes.sourceType,
      originalAuthor: notes.originalAuthor,
      sourceUrl: notes.sourceUrl,
      educationLevel: notes.educationLevel,
      course: notes.course,
      grade: notes.grade,
    })
    .from(notes)
    .where(
      and(
        eq(notes.contributorId, userId),
        eq(notes.status, "PUBLISHED"),
        eq(notes.processingStatus, "READY"),
        ne(notes.status, "REMOVED")
      )
    )
    .orderBy(desc(notes.createdAt))
    .limit(10)

  if (sourceNotes.length === 0) {
    sourceNotes = await tx
      .select({
        fileKey: notes.fileKey,
        fileHash: notes.fileHash,
        fileSizeBytes: notes.fileSizeBytes,
        pageCount: notes.pageCount,
        subject: notes.subject,
        category: notes.category,
        sourceType: notes.sourceType,
        originalAuthor: notes.originalAuthor,
        sourceUrl: notes.sourceUrl,
        educationLevel: notes.educationLevel,
        course: notes.course,
        grade: notes.grade,
      })
      .from(notes)
      .where(
        and(eq(notes.status, "PUBLISHED"), eq(notes.processingStatus, "READY"))
      )
      .orderBy(desc(notes.createdAt))
      .limit(10)
  }

  if (sourceNotes.length === 0) return []

  const seededNoteIds: string[] = []

  for (const [index, template] of PRIVATE_NOTE_TEMPLATES.entries()) {
    const source = sourceNotes[index % sourceNotes.length]
    const [existing] = await tx
      .select({ contributorId: notes.contributorId })
      .from(notes)
      .where(eq(notes.slug, template.slug))
      .limit(1)

    if (existing && existing.contributorId !== userId) {
      throw new Error(
        `Seed note slug is already used by another account: ${template.slug}`
      )
    }

    const fileHash = createHash("sha256")
      .update(`${source.fileHash}:seed-private:${template.slug}`)
      .digest("hex")

    const noteValues = {
      slug: template.slug,
      title: template.title,
      description: template.description,
      contributorId: userId,
      subject: source.subject,
      category: source.category,
      sourceType: source.sourceType,
      originalAuthor: source.originalAuthor,
      sourceUrl: source.sourceUrl,
      educationLevel: source.educationLevel,
      course: source.course,
      grade: source.grade,
      topic: "Private storage testing",
      fileKey: source.fileKey,
      fileHash,
      fileSizeBytes: source.fileSizeBytes,
      pageCount: source.pageCount,
      processingStatus: "READY" as const,
      status: template.status,
      rejectionReason:
        template.status === "REJECTED"
          ? "Seeded rejection for testing private storage states."
          : null,
      downloadCount: 0,
      viewCount: 0,
      publishedAt: null,
      tags: ["test-data", "private-storage"],
      updatedAt: new Date(),
    }

    const [note] = await tx
      .insert(notes)
      .values(noteValues)
      .onConflictDoUpdate({
        target: notes.slug,
        set: noteValues,
      })
      .returning({ id: notes.id })

    seededNoteIds.push(note.id)
  }

  return seededNoteIds
}

function pickNoteIds(
  userNotes: { id: string; status: string }[],
  kind: NoteKind,
  offset: number,
  limit = 4
): string[] {
  const availableNotes = userNotes.filter((note) => note.status !== "REMOVED")
  const privateNotes = availableNotes.filter(
    (note) => note.status !== "PUBLISHED"
  )
  const filtered =
    kind === "published"
      ? availableNotes.filter((note) => note.status === "PUBLISHED")
      : kind === "private" && privateNotes.length > 0
        ? privateNotes
        : availableNotes

  if (filtered.length === 0) return []

  return Array.from(
    { length: Math.min(limit, filtered.length) },
    (_, index) => filtered[(offset + index) % filtered.length].id
  )
}

async function seedUserCollections(email: string) {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(734222)`)

    const [user] = await tx
      .select({ id: users.id, name: users.name, username: users.username })
      .from(users)
      .where(sql`lower(${users.email}) = ${email.toLowerCase()}`)
      .limit(1)

    if (!user) {
      throw new Error(`No account found for ${email}.`)
    }

    const privateNoteIds = await seedPrivateNotes(tx, user.id)

    const existingCollections = await tx
      .select({ position: collections.position })
      .from(collections)
      .where(eq(collections.ownerId, user.id))

    const nextPosition =
      existingCollections.reduce(
        (maximum, collection) => Math.max(maximum, collection.position),
        -1
      ) + 1

    const collectionIds = new Map<string, string>()

    for (const [index, template] of COLLECTION_TEMPLATES.entries()) {
      const parentId = template.parentSlug
        ? (collectionIds.get(template.parentSlug) ?? null)
        : null

      const [collection] = await tx
        .insert(collections)
        .values({
          ownerId: user.id,
          parentId,
          name: template.name,
          slug: template.slug,
          description: template.description,
          visibility: template.visibility,
          position: nextPosition + index,
        })
        .onConflictDoUpdate({
          target: [collections.ownerId, collections.slug],
          set: {
            parentId,
            name: template.name,
            description: template.description,
            visibility: template.visibility,
            updatedAt: new Date(),
          },
        })
        .returning({ id: collections.id })

      collectionIds.set(template.slug, collection.id)
    }

    const userNotes = await tx
      .select({ id: notes.id, status: notes.status })
      .from(notes)
      .where(eq(notes.contributorId, user.id))
      .orderBy(desc(notes.createdAt))

    for (const [index, template] of COLLECTION_TEMPLATES.entries()) {
      const collectionId = collectionIds.get(template.slug)
      if (!collectionId) continue

      const noteIds = pickNoteIds(userNotes, template.noteKind, index)
      if (noteIds.length === 0) continue

      await tx
        .insert(collectionNotes)
        .values(
          noteIds.map((noteId) => ({
            collectionId,
            noteId,
          }))
        )
        .onConflictDoNothing()
    }

    const seededIds = [...collectionIds.values()]
    const noteCounts = await tx
      .select({
        collectionId: collectionNotes.collectionId,
        noteCount: sql<number>`count(*)::int`,
      })
      .from(collectionNotes)
      .where(inArray(collectionNotes.collectionId, seededIds))
      .groupBy(collectionNotes.collectionId)

    const noteCountByCollection = new Map(
      noteCounts.map((row) => [row.collectionId, Number(row.noteCount)])
    )

    const [storageAggregate] = await tx
      .select({
        usedBytes: sql<string>`coalesce(sum(${notes.fileSizeBytes}), 0)::bigint`,
      })
      .from(notes)
      .where(
        and(
          ne(notes.status, "REMOVED"),
          or(
            and(
              eq(notes.contributorId, user.id),
              inArray(notes.status, ["DRAFT", "PENDING_REVIEW", "REJECTED"])
            ),
            sql<boolean>`exists (
              select 1
              from ${collectionNotes}
              inner join ${collections}
                on ${collections.id} = ${collectionNotes.collectionId}
              where ${collectionNotes.noteId} = ${notes.id}
                and ${collections.ownerId} = ${user.id}
                and ${collections.visibility} = 'PRIVATE'
            )`
          )
        )
      )

    return {
      user,
      privateNoteCount: privateNoteIds.length,
      storageUsedBytes: Number(storageAggregate?.usedBytes ?? 0),
      noteCounts: {
        all: userNotes.length,
        published: userNotes.filter((note) => note.status === "PUBLISHED")
          .length,
        private: userNotes.filter(
          (note) => note.status !== "PUBLISHED" && note.status !== "REMOVED"
        ).length,
      },
      collections: COLLECTION_TEMPLATES.map((template) => {
        const id = collectionIds.get(template.slug)!
        return {
          name: template.name,
          slug: template.slug,
          visibility: template.visibility,
          parent: template.parentSlug,
          noteCount: noteCountByCollection.get(id) ?? 0,
        }
      }),
    }
  })
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required. Run with --env-file=.env.")
  }

  const email = process.argv[2]?.trim()
  if (!email) {
    throw new Error(
      "Usage: tsx --env-file=.env scripts/seed-user-collections.ts <email>"
    )
  }

  const result = await seedUserCollections(email)

  console.log(
    `Seeded test collections and private notes for ${result.user.name} (${email}).`
  )
  console.table(result.collections)
  console.log("Available notes:", result.noteCounts)
  console.log(
    `Private storage usage: ${(result.storageUsedBytes / 1024 / 1024).toFixed(2)} MB (${result.privateNoteCount} unpublished test notes).`
  )
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error("Collection seed failed:", error)
    process.exit(1)
  })
