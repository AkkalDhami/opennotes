import { ZipArchive } from "archiver"
import { and, eq, inArray } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { NextRequest, NextResponse } from "next/server"
import { PassThrough, Readable } from "node:stream"
import { finished } from "node:stream/promises"
import { z } from "zod"

import { db, collections, collectionNotes, notes } from "@/db"
import {
  generateHashDownloader,
  generateHashViewer,
} from "@/helpers/token.helper"
import {
  buildCollectionArchiveEntries,
  type ArchiveCollectionNode,
} from "@/lib/collections/collection-archive"
import {
  checkRateLimit,
  getClientIP,
  RATE_LIMITS,
} from "@/lib/custom-rate-limiter"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import {
  recordNoteDownload,
  recordNoteView,
} from "@/lib/analytics/note-engagement"
import {
  getTrackingVisitor,
  setTrackingVisitorCookie,
} from "@/lib/analytics/tracking-visitor"
import { resolveNoteFileUrl } from "@/lib/notes/file-url"
import { getPublicChildCollections } from "@/lib/user/collection-queries"
import { syncContributorAchievements } from "@/lib/contributors/sync"
import { slugify } from "@/utils/slug"

export const runtime = "nodejs"

const MAX_ARCHIVE_FILES = 100
const MAX_ARCHIVE_BYTES = 500 * 1024 * 1024

function collectCollectionIds(
  rootId: string,
  children: Awaited<ReturnType<typeof getPublicChildCollections>>
): string[] {
  const ids = [rootId]

  function visit(nodes: Awaited<ReturnType<typeof getPublicChildCollections>>) {
    for (const node of nodes) {
      ids.push(node.id)
      visit(node.children)
    }
  }

  visit(children)
  return ids
}

function toArchiveTree(
  root: { id: string; name: string },
  children: Awaited<ReturnType<typeof getPublicChildCollections>>
): ArchiveCollectionNode {
  return {
    id: root.id,
    name: root.name,
    children: children.map((child) => toArchiveTree(child, child.children)),
  }
}

function toNodeReadable(stream: ReadableStream<Uint8Array>): Readable {
  async function* chunks() {
    const reader = stream.getReader()
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) return
        yield value
      }
    } finally {
      reader.releaseLock()
    }
  }

  return Readable.from(chunks())
}

function toWebReadableStream(output: PassThrough): ReadableStream<Uint8Array> {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      output.on("data", (chunk: Buffer) =>
        controller.enqueue(new Uint8Array(chunk))
      )
      output.once("end", () => controller.close())
      output.once("error", (error: Error) => controller.error(error))
    },
    cancel() {
      output.destroy()
    },
  })
}

export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/collections/[id]/download">
) {
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json(
      { success: false, message: "Collection not found." },
      { status: 404 }
    )
  }

  try {
    const user = await getCurrentUser()
    const rateLimitKey = user
      ? `collection-download:user:${user.id}`
      : `collection-download:ip:${getClientIP(request)}`
    const rateLimit = checkRateLimit(
      rateLimitKey,
      RATE_LIMITS.collectionDownload
    )

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many collection downloads. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "X-RateLimit-Limit":
              RATE_LIMITS.collectionDownload.maxRequests.toString(),
            "X-RateLimit-Remaining": rateLimit.remaining.toString(),
            "Retry-After": String(
              Math.ceil((rateLimit.resetTime - Date.now()) / 1000)
            ),
          },
        }
      )
    }

    const [collection] = await db
      .select({
        id: collections.id,
        name: collections.name,
        visibility: collections.visibility,
      })
      .from(collections)
      .where(eq(collections.id, id))
      .limit(1)

    if (!collection || collection.visibility !== "PUBLIC") {
      return NextResponse.json(
        { success: false, message: "Collection not found." },
        { status: 404 }
      )
    }

    const children = await getPublicChildCollections(collection.id)
    const collectionIds = collectCollectionIds(collection.id, children)
    const rows = await db
      .select({
        collectionId: collectionNotes.collectionId,
        id: notes.id,
        contributorId: notes.contributorId,
        title: notes.title,
        fileKey: notes.fileKey,
        fileSizeBytes: notes.fileSizeBytes,
      })
      .from(collectionNotes)
      .innerJoin(notes, eq(notes.id, collectionNotes.noteId))
      .where(
        and(
          inArray(collectionNotes.collectionId, collectionIds),
          eq(notes.status, "PUBLISHED")
        )
      )

    const entries = buildCollectionArchiveEntries(
      toArchiveTree(collection, children),
      rows
    )

    if (entries.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "This collection has no published notes to download.",
        },
        { status: 404 }
      )
    }

    if (
      entries.length > MAX_ARCHIVE_FILES ||
      entries.reduce((total, entry) => total + entry.fileSizeBytes, 0) >
        MAX_ARCHIVE_BYTES
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This collection is too large to download as one ZIP. Try downloading fewer notes at a time.",
        },
        { status: 413 }
      )
    }

    const files = await Promise.all(
      entries.map(async (entry) => ({
        ...entry,
        fileUrl: await resolveNoteFileUrl(entry.fileKey),
      }))
    )

    if (files.some((file) => !file.fileUrl)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A note file is temporarily unavailable. Please try again later.",
        },
        { status: 502 }
      )
    }

    const visitor = getTrackingVisitor(request)
    const downloadHash = generateHashDownloader(visitor.id)
    const viewHash = generateHashViewer(visitor.id)

    const output = new PassThrough()
    const archive = new ZipArchive({ zlib: { level: 1 } })
    const controller = new AbortController()
    const archiveName = `${slugify(collection.name)}-notes.zip`
    const contributorsToSync = new Set<string>()

    archive.on("warning", (error: Error) => archive.destroy(error))
    archive.on("error", (error: Error) => {
      console.error(
        "[GET /api/collections/[id]/download] ZIP stream failed",
        error
      )
      output.destroy(error)
    })
    output.once("close", () => {
      if (!archive.readableEnded) {
        controller.abort()
        archive.destroy()
      }
    })
    archive.pipe(output)

    void (async () => {
      for (const file of files) {
        if (!file.fileUrl) throw new Error("A collection PDF URL is missing.")

        const response = await fetch(file.fileUrl, {
          cache: "no-store",
          signal: controller.signal,
        })

        if (!response.ok || !response.body) {
          await response.body?.cancel()
          throw new Error(`ImageKit returned ${response.status} for a PDF.`)
        }

        const source = toNodeReadable(response.body)
        archive.append(source, { name: file.archivePath })
        await finished(source)

        const [viewResult, downloadResult] = await Promise.all([
          recordNoteView(file.id, viewHash, {
            source: "collection_zip",
          }),
          recordNoteDownload(file.id, downloadHash, {
            source: "collection_zip",
          }),
        ])

        for (const result of [viewResult, downloadResult]) {
          if (!result?.isNewEvent) continue
          contributorsToSync.add(result.contributorId)
          revalidatePath(`/notes/${result.slug}`)
        }
      }

      const syncResults = await Promise.allSettled(
        [...contributorsToSync].map((contributorId) =>
          syncContributorAchievements(contributorId)
        )
      )
      for (const result of syncResults) {
        if (result.status === "rejected") {
          console.error(
            "[GET /api/collections/[id]/download] Contributor stats sync failed",
            result.reason
          )
        }
      }

      await archive.finalize()
    })().catch((error: unknown) => {
      if (!controller.signal.aborted) {
        archive.destroy(
          error instanceof Error ? error : new Error("ZIP generation failed.")
        )
      }
    })

    return setTrackingVisitorCookie(
      new NextResponse(toWebReadableStream(output), {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${archiveName}"; filename*=UTF-8''${encodeURIComponent(archiveName)}`,
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      }),
      visitor
    )
  } catch (error) {
    console.error("[GET /api/collections/[id]/download]", error)
    return NextResponse.json(
      { success: false, message: "Unable to download this collection." },
      { status: 500 }
    )
  }
}
