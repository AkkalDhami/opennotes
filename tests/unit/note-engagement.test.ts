import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  redisSet: vi.fn(),
  redisDel: vi.fn(),
  selectLimit: vi.fn(),
  updateSet: vi.fn(),
  updateReturning: vi.fn(),
}))

vi.mock("@/configs/redis", () => ({
  default: {
    set: mocks.redisSet,
    del: mocks.redisDel,
  },
}))

vi.mock("@/db", () => ({
  db: {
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
  },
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
    mocks.selectLimit.mockResolvedValue([{ slug: "physics-notes" }])
    mocks.redisSet.mockResolvedValue("OK")
    mocks.updateReturning.mockResolvedValue([{ slug: "physics-notes" }])
    mocks.updateSet.mockReturnValue({
      where: () => ({
        returning: mocks.updateReturning,
      }),
    })
  })

  it("increments a view once and stores its deduplication key in Redis for 24 hours", async () => {
    await expect(recordNoteView("note-id", "visitor-hash")).resolves.toEqual({
      slug: "physics-notes",
      isNewEvent: true,
    })

    expect(mocks.redisSet).toHaveBeenCalledWith(
      "note-engagement:view:24h:note-id:visitor-hash",
      "1",
      { nx: true, ex: 86_400 }
    )
    expect(mocks.updateSet).toHaveBeenCalledOnce()
    expect(mocks.updateSet.mock.calls[0][0]).toHaveProperty("viewCount")
  })

  it("does not increment again while the Redis deduplication key exists", async () => {
    mocks.redisSet.mockResolvedValueOnce(null)

    await expect(
      recordNoteDownload("note-id", "visitor-hash")
    ).resolves.toEqual({
      slug: "physics-notes",
      isNewEvent: false,
    })

    expect(mocks.updateSet).not.toHaveBeenCalled()
  })
})
