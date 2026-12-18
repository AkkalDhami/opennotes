"use client"

import { useId, useState } from "react"
import Link from "next/link"
import type { Route } from "next"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowDown01Icon,
  ArrowRight01Icon,
  Folder01Icon,
  FolderOpenIcon,
} from "@hugeicons/core-free-icons"

import { buildCollectionSharePath } from "@/lib/user/collection-share"
import { formatCompactNumber } from "@/utils/format"
import { Button } from "../ui/button"
import { CollectionSaveButton } from "./collection-save-button"
import { CollectionDownloadButton } from "@/components/collections/collection-download-button"

export type CollectionTreeViewNode = {
  id: string
  name: string
  slug: string
  description: string | null
  noteCount: number
  children: CollectionTreeViewNode[]
}

function hasDownloadableNotes(node: CollectionTreeViewNode): boolean {
  return node.noteCount > 0 || node.children.some(hasDownloadableNotes)
}

export function PublicCollectionTree({
  nodes,
  showSaveButtons = false,
  label = "Subcollections",
}: {
  nodes: CollectionTreeViewNode[]
  showSaveButtons?: boolean
  label?: string
}) {
  return (
    <ul aria-label={label} className="space-y-1 rounded-lg border bg-card p-2">
      {nodes.map((node) => (
        <CollectionTreeItem
          key={node.id}
          node={node}
          showSaveButtons={showSaveButtons}
          showDownloadButtons
        />
      ))}
    </ul>
  )
}

function CollectionTreeItem({
  node,
  showSaveButtons,
  showDownloadButtons,
}: {
  node: CollectionTreeViewNode
  showSaveButtons: boolean
  showDownloadButtons: boolean
}) {
  const [expanded, setExpanded] = useState(true)
  const childrenId = useId()
  const hasChildren = node.children.length > 0

  return (
    <li>
      <div className="flex items-center gap-1">
        {hasChildren ? (
          <Button
            variant="ghost"
            size="icon"
            type="button"
            aria-label={
              expanded ? `Collapse ${node.name}` : `Expand ${node.name}`
            }
            aria-expanded={expanded}
            aria-controls={childrenId}
            onClick={() => setExpanded((current) => !current)}
          >
            <HugeiconsIcon
              icon={expanded ? ArrowDown01Icon : ArrowRight01Icon}
              size={16}
              color="currentColor"
              strokeWidth={2}
            />
          </Button>
        ) : (
          <span className="size-11 shrink-0" aria-hidden="true" />
        )}
        <Link
          href={buildCollectionSharePath(node) as Route}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-md px-3 py-2.5 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <HugeiconsIcon
            icon={expanded && hasChildren ? FolderOpenIcon : Folder01Icon}
            size={18}
            color="currentColor"
            strokeWidth={2}
            className="shrink-0 text-primary"
          />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{node.name}</span>
            {node.description && (
              <span className="block truncate text-sm text-muted-foreground">
                {node.description}
              </span>
            )}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {formatCompactNumber(node.noteCount)}{" "}
            {node.noteCount === 1 ? "Note" : "Notes"}
          </span>
        </Link>
        {showSaveButtons && (
          <CollectionSaveButton collectionId={node.id} compact initialSaved />
        )}
        {showDownloadButtons && hasDownloadableNotes(node) && (
          <CollectionDownloadButton
            collectionId={node.id}
            collectionName={node.name}
            compact
          />
        )}
      </div>
      {hasChildren && (
        <ul
          id={childrenId}
          aria-label={`${node.name} subcollections`}
          hidden={!expanded}
          className="ml-4 space-y-1 border-l pl-3 sm:ml-6"
        >
          {node.children.map((child) => (
            <CollectionTreeItem
              key={child.id}
              node={child}
              showSaveButtons={showSaveButtons}
              showDownloadButtons={showDownloadButtons}
            />
          ))}
        </ul>
      )}
    </li>
  )
}
