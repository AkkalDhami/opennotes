import { describe, expect, it } from "vitest"
import { buildCollectionArchiveEntries } from "@/lib/collections/collection-archive"

describe("buildCollectionArchiveEntries", () => {
  it("keeps nested collection folders and includes each note once", () => {
    const root = {
      id: "root-12345678",
      name: "Physics",
      children: [
        {
          id: "child-abcdefgh",
          name: "Exam Prep",
          children: [],
        },
      ],
    }

    const entries = buildCollectionArchiveEntries(root, [
      {
        id: "note-12345678",
        collectionId: "root-12345678",
        contributorId: "user-12345678",
        title: "Mechanics",
        fileKey: "file-1",
        fileSizeBytes: 1200,
      },
      {
        id: "note-abcdefgh",
        collectionId: "child-abcdefgh",
        contributorId: "user-abcdefgh",
        title: "../Ray Optics",
        fileKey: "file-2",
        fileSizeBytes: 2400,
      },
      {
        id: "note-12345678",
        collectionId: "child-abcdefgh",
        contributorId: "user-12345678",
        title: "Mechanics",
        fileKey: "file-1",
        fileSizeBytes: 1200,
      },
    ])

    expect(entries).toHaveLength(2)
    expect(entries[0].archivePath).toBe(
      "physics-root-123/mechanics-note-123.pdf"
    )
    expect(entries[1].archivePath).toBe(
      "physics-root-123/exam-prep-child-ab/ray-optics-note-abc.pdf"
    )
    expect(entries[1].archivePath).not.toContain("..")
  })
})
