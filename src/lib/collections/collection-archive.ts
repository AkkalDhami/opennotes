import { slugify } from "@/utils/slug"

export interface ArchiveCollectionNode {
  id: string
  name: string
  children: ArchiveCollectionNode[]
}

export interface ArchiveCollectionNote {
  id: string
  collectionId: string
  contributorId: string
  title: string
  fileKey: string
  fileSizeBytes: number
}

export interface CollectionArchiveEntry extends ArchiveCollectionNote {
  archivePath: string
}

export function buildCollectionArchiveEntries(
  root: ArchiveCollectionNode,
  notes: ArchiveCollectionNote[]
): CollectionArchiveEntry[] {
  const paths = new Map<string, string[]>()
  const depths = new Map<string, number>()

  function visit(node: ArchiveCollectionNode, parentPath: string[]) {
    const folderName = `${slugify(node.name).slice(0, 100)}-${node.id.slice(0, 8)}`
    const path = [...parentPath, folderName]
    paths.set(node.id, path)
    depths.set(node.id, parentPath.length)

    for (const child of node.children) {
      visit(child, path)
    }
  }

  visit(root, [])

  const seen = new Set<string>()
  const orderedNotes = [...notes].sort(
    (left, right) =>
      (depths.get(left.collectionId) ?? Number.MAX_SAFE_INTEGER) -
        (depths.get(right.collectionId) ?? Number.MAX_SAFE_INTEGER) ||
      left.id.localeCompare(right.id)
  )

  const entries: CollectionArchiveEntry[] = []
  for (const note of orderedNotes) {
    const collectionPath = paths.get(note.collectionId)
    if (!collectionPath || seen.has(note.id)) continue
    seen.add(note.id)

    const fileName = `${slugify(note.title).slice(0, 120)}-${note.id.slice(0, 8)}.pdf`
    entries.push({
      ...note,
      archivePath: [...collectionPath, fileName].join("/"),
    })
  }

  return entries
}
