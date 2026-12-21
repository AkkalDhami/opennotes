import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  redisSet: vi.fn(),
  redisDel: vi.fn(),
  selectLimit: vi.fn(),
  updateSet: vi.fn(),
  updateReturning: vi.fn(),
  scoreEventInsert: vi.fn(),
}))

vi.mock("@/configs/redis", () => ({
  default: {
    set: mocks.redisSet,
    del: mocks.redisDel,
  },
}))

vi.mock("@/db", () => ({
  db: {
    transaction: (callback: (tx: unknown) => unknown) =>
      callback({
        update: () => ({
          set: mocks.updateSet,
        }),
        insert: () => ({
          values: mocks.scoreEventInsert,
        }),
      }),
    select: () => ({
      from: () => ({
        where: () => ({
          limit: mocks.selectLimit,
        }),
      }),
    }),
    update: () => ({
      set: mocks.updateSet,
    }),
  },
  notes: {
    id: "notes.id",
    slug: "notes.slug",
    status: "notes.status",
    viewCount: "notes.viewCount",
    downloadCount: "notes.downloadCount",
    contributorId: "notes.contributorId",
  },
  contributorScoreEvents: "contributorScoreEvents",
}))

vi.mock("drizzle-orm", () => ({
  and: vi.fn(),
  eq: vi.fn(),
  sql: vi.fn((strings: TemplateStringsArray, ...values: unknown[]) => ({
    strings,
    values,
  })),
}))

import {
  recordNoteDownload,
  recordNoteView,
} from "@/lib/analytics/note-engagement"

describe("note engagement deduplication", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.selectLimit.mockResolvedValue([
      { slug: "physics-notes", contributorId: "contributor-id" },
    ])
    mocks.redisSet.mockResolvedValue("OK")
    mocks.updateReturning.mockResolvedValue([
      { slug: "physics-notes", contributorId: "contributor-id" },
    ])
    mocks.updateSet.mockReturnValue({
      where: () => ({
        returning: mocks.updateReturning,
      }),
    })
    mocks.scoreEventInsert.mockResolvedValue(undefined)
  })

  it("increments a view once and stores its deduplication key in Redis for 24 hours", async () => {
    await expect(recordNoteView("note-id", "visitor-hash")).resolves.toEqual({
      slug: "physics-notes",
      contributorId: "contributor-id",
      isNewEvent: true,
    })

    expect(mocks.redisSet).toHaveBeenCalledWith(
      "note-engagement:view:24h:note-id:visitor-hash",
      "1",
      { nx: true, ex: 86_400 }
    )
    expect(mocks.updateSet).toHaveBeenCalledOnce()
    expect(mocks.updateSet.mock.calls[0][0]).toHaveProperty("viewCount")
    expect(mocks.scoreEventInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "contributor-id",
        noteId: "note-id",
        type: "NOTE_VIEWED",
        points: 0.1,
        metadata: { source: "note" },
      })
    )
  })

  it("does not increment again while the Redis deduplication key exists", async () => {
    mocks.redisSet.mockResolvedValueOnce(null)

    await expect(
      recordNoteDownload("note-id", "visitor-hash")
    ).resolves.toEqual({
      slug: "physics-notes",
      contributorId: "contributor-id",
      isNewEvent: false,
    })

    expect(mocks.updateSet).not.toHaveBeenCalled()
    expect(mocks.scoreEventInsert).not.toHaveBeenCalled()
  })
})
