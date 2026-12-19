import { Suspense } from "react"
import type { Metadata } from "next"
import type { Route } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowLeft02Icon,
  Download01Icon,
  File01Icon,
  Folder01Icon,
  FolderLibraryIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons"

import { NoteCard } from "@/components/notes/note-card"
import { CollectionCard } from "@/components/collections/collection-card"
import {
  PublicCollectionTree,
  type CollectionTreeViewNode,
} from "@/components/collections/public-collection-tree"
import { CollectionSaveButton } from "@/components/collections/collection-save-button"
import {
  CollectionViewSwitcher,
  type CollectionViewOption,
} from "@/components/user/collections/collection-view-switcher"
import { buttonVariants } from "@/components/ui/button"
import { APP_NAME } from "@/constants/app.constants"
import { cn } from "@/lib/utils"
import { createMetadata } from "@/lib/seo"
import {
  getCollectionNotes,
  getPublicChildCollections,
  getPublicCollectionAncestors,
  getPublicCollectionByShareSlug,
  getPublicCollectionOwner,
  type CollectionTreeNode,
  type CollectionRecord,
  type PublicCollectionOwner,
} from "@/lib/user/collection-queries"
import { isCollectionSaved } from "@/lib/collections/collections-queries"
import { buildCollectionSharePath } from "@/lib/user/collection-share"
import { formatCompactNumber } from "@/utils/format"
import { formatRelativeTime } from "@/utils/format-date"
import { VerifiedUserAvatar } from "@/components/shared/verified-user-avatar"
import { ShareCollectionButton } from "@/components/user/collections/share-collection-button"
import { CollectionDownloadButton } from "@/components/collections/collection-download-button"
import { getCurrentUser } from "@/lib/auth/get-current-user"
import { Skeleton } from "@/components/ui/skeleton"
import type { PublicNote } from "@/types/note"
import { Heading } from "@/components/ui/heading"

function toCollectionTreeViewNodes(
  nodes: CollectionTreeNode[]
): CollectionTreeViewNode[] {
  return nodes.map((node) => ({
    id: node.id,
    name: node.name,
    slug: node.slug,
    description: node.description,
    noteCount: node.stats.noteCount,
    children: toCollectionTreeViewNodes(node.children),
  }))
}

function hasPublishedNotesInTree(node: CollectionTreeNode): boolean {
  return node.stats.noteCount > 0 || node.children.some(hasPublishedNotesInTree)
}

type PublicCollectionPageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ view?: string }>
}

export async function generateMetadata({
  params,
}: PublicCollectionPageProps): Promise<Metadata> {
  const { slug } = await params
  const collection = await getPublicCollectionByShareSlug(slug)

  if (!collection) {
    return {
      title: "Collection Not Found",
      robots: { index: false, follow: false },
    }
  }

  const owner = await getPublicCollectionOwner(collection.ownerId)
  const ownerName = owner?.name ?? owner?.username ?? "a contributor"

  return createMetadata({
    title: `${collection.name} Collection by @${owner?.username}(${ownerName})`,
    description:
      collection.description ||
      `A collection of study notes and materials curated by @${owner?.username}(${ownerName}) on ${APP_NAME}.`,
    path: buildCollectionSharePath(collection),
  })
}

async function CollectionSaveAction({
  collectionId,
  initialSavedPromise,
}: {
  collectionId: string
  initialSavedPromise: Promise<boolean>
}) {
  const initialSaved = await initialSavedPromise

  return (
    <CollectionSaveButton
      collectionId={collectionId}
      compact
      initialSaved={initialSaved}
    />
  )
}

async function CollectionDownloadAction({
  collectionId,
  collectionName,
  childrenPromise,
  notesPromise,
}: {
  collectionId: string
  collectionName: string
  childrenPromise: ReturnType<typeof getPublicChildCollections>
  notesPromise: Promise<PublicNote[]>
}) {
  const [children, notes] = await Promise.all([childrenPromise, notesPromise])
  const hasNotes = notes.length > 0 || children.some(hasPublishedNotesInTree)

  if (!hasNotes) return null

  return (
    <CollectionDownloadButton
      collectionId={collectionId}
      collectionName={collectionName}
    />
  )
}

async function CollectionBreadcrumbs({
  collection,
  ancestorsPromise,
}: {
  collection: CollectionRecord
  ancestorsPromise: ReturnType<typeof getPublicCollectionAncestors>
}) {
  const ancestors = await ancestorsPromise

  if (ancestors.length === 0) return null

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted-foreground">
        {ancestors.map((ancestor) => (
          <li key={ancestor.id} className="flex items-center gap-1.5">
            <Link
              href={buildCollectionSharePath(ancestor) as Route}
              className="rounded underline-offset-2 hover:text-primary hover:underline"
            >
              {ancestor.name}
            </Link>
            <span aria-hidden="true">/</span>
          </li>
        ))}
        <li aria-current="page" className="text-foreground">
          {collection.name}
        </li>
      </ol>
    </nav>
  )
}

async function CollectionOwner({
  ownerPromise,
}: {
  ownerPromise: Promise<PublicCollectionOwner | null>
}) {
  const owner = await ownerPromise

  if (!owner) return null

  const ownerLabel = owner.name ?? owner.username ?? "A contributor"

  return (
    <div className="flex items-center gap-3">
      <VerifiedUserAvatar
        avatarUrl={owner.avatarUrl}
        displayName={ownerLabel}
      />

      <div className="text-sm">
        <p className="text-muted-foreground">Created by</p>
        {owner.username ? (
          <Link
            href={`/contributors/${owner.username}` as Route}
            className="group text-base font-medium text-foreground underline-offset-2 hover:text-primary hover:underline"
          >
            {ownerLabel}{" "}
            <span className="text-sm text-muted-foreground group-hover:text-primary">
              @{owner.username}
            </span>
          </Link>
        ) : (
          <span className="text-base font-medium text-foreground">
            {ownerLabel}
          </span>
        )}
      </div>
    </div>
  )
}

async function CollectionDetails({
  childrenPromise,
  notesPromise,
  view,
}: {
  childrenPromise: ReturnType<typeof getPublicChildCollections>
  notesPromise: Promise<PublicNote[]>
  view: CollectionViewOption
}) {
  const [children, notes] = await Promise.all([childrenPromise, notesPromise])
  const noteCount = notes.length
  const downloadCount = notes.reduce(
    (sum, note) => sum + (note.downloadCount ?? 0),
    0
  )
  const viewCount = notes.reduce((sum, note) => sum + (note.viewCount ?? 0), 0)

  return (
    <>
      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground lowercase">
        <span className="flex items-center gap-1.5">
          <HugeiconsIcon
            icon={File01Icon}
            size={16}
            color="currentColor"
            strokeWidth={2}
          />
          {formatCompactNumber(noteCount)} {noteCount === 1 ? "Note" : "Notes"}
        </span>
        <span className="flex items-center gap-1.5">
          <HugeiconsIcon
            icon={Download01Icon}
            size={16}
            color="currentColor"
            strokeWidth={2}
          />
          {formatCompactNumber(downloadCount)}{" "}
          {downloadCount === 1 ? "Download" : "Downloads"}
        </span>
        <span className="flex items-center gap-1.5">
          <HugeiconsIcon
            icon={ViewIcon}
            size={16}
            color="currentColor"
            strokeWidth={2}
          />
          {formatCompactNumber(viewCount)} Views
        </span>
        {children.length > 0 && (
          <span className="flex items-center gap-1.5">
            <HugeiconsIcon
              icon={FolderLibraryIcon}
              size={16}
              color="currentColor"
              strokeWidth={2}
            />
            {children.length}{" "}
            {children.length === 1 ? "Subcollection" : "Subcollections"}
          </span>
        )}
      </div>

      {children.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-muted-foreground">
              Subcollections
            </h2>
            <CollectionViewSwitcher
              value={view}
              views={["grid", "list", "tree"]}
              label="Subcollection layout"
            />
          </div>
          {view === "tree" ? (
            <PublicCollectionTree nodes={toCollectionTreeViewNodes(children)} />
          ) : view === "list" ? (
            <div className="divide-y divide-border rounded-lg border bg-card">
              {children.map((child) => (
                <div
                  key={child.id}
                  className="flex items-center gap-2 px-4 py-3 hover:bg-muted/40"
                >
                  <Link
                    href={buildCollectionSharePath(child) as Route}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <HugeiconsIcon
                      icon={Folder01Icon}
                      size={20}
                      color="currentColor"
                      strokeWidth={2}
                      className="text-primary"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{child.name}</div>
                      {child.description && (
                        <div className="truncate text-sm text-muted-foreground">
                          {child.description}
                        </div>
                      )}
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatCompactNumber(child.stats.noteCount)} Notes
                    </span>
                  </Link>
                  {hasPublishedNotesInTree(child) && (
                    <CollectionDownloadButton
                      collectionId={child.id}
                      collectionName={child.name}
                      compact
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {children.map((child) => (
                <CollectionCard
                  key={child.id}
                  c={{
                    id: child.id,
                    name: child.name,
                    slug: child.slug,
                    description: child.description,
                    noteCount: child.stats.noteCount,
                    hasDownloadableNotes: hasPublishedNotesInTree(child),
                    downloads: child.stats.downloadCount,
                    views: child.stats.viewCount,
                  }}
                  href={buildCollectionSharePath(child)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-muted-foreground">Notes</h2>
        {notes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            This collection doesn&apos;t have any published notes yet.
          </p>
        ) : (
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {notes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}

export default async function page({
  params,
  searchParams,
}: PublicCollectionPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const view: CollectionViewOption =
    query.view === "list" || query.view === "tree" ? query.view : "grid"

  const collection = await getPublicCollectionByShareSlug(slug)
  if (!collection) notFound()

  const userPromise = getCurrentUser()
  const ownerPromise = getPublicCollectionOwner(collection.ownerId)
  const ancestorsPromise = getPublicCollectionAncestors(collection)
  const childrenPromise = getPublicChildCollections(collection.id)
  // Published notes only. The owner may have pending, rejected, or taken-down
  // notes filed in here and a public page must never surface them.
  const notesPromise = getCollectionNotes(collection.id, {
    publishedOnly: true,
  })
  const initialSavedPromise = userPromise.then((user) =>
    isCollectionSaved(user?.id, collection.id)
  )

  return (
    <>
      <div className="flex flex-wrap justify-between gap-3">
        <Link
          href={"/collections" as Route}
          className={cn(buttonVariants({ variant: "secondary" }), "w-fit")}
        >
          <HugeiconsIcon
            icon={ArrowLeft02Icon}
            size={22}
            color="currentColor"
            strokeWidth={1.5}
          />{" "}
          Explore Collections
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-4">
          <Suspense fallback={<Skeleton className="size-9 rounded-md" />}>
            <CollectionSaveAction
              collectionId={collection.id}
              initialSavedPromise={initialSavedPromise}
            />
          </Suspense>
          <Suspense fallback={<Skeleton className="h-9 w-28 rounded-md" />}>
            <CollectionDownloadAction
              collectionId={collection.id}
              collectionName={collection.name}
              childrenPromise={childrenPromise}
              notesPromise={notesPromise}
            />
          </Suspense>
          <ShareCollectionButton
            collection={collection}
            label="Share Collection"
          />
        </div>
      </div>

      <Suspense fallback={<Skeleton className="h-5 w-64 max-w-full" />}>
        <CollectionBreadcrumbs
          collection={collection}
          ancestorsPromise={ancestorsPromise}
        />
      </Suspense>

      <div className="space-y-2">
        <Heading as="h1">{collection.name}</Heading>
        <div className="space-y-0">
          {collection.description && (
            <p className="max-w-2xl text-muted-foreground">
              {collection.description}
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Updated {formatRelativeTime(new Date(collection.updatedAt))}
          </p>
        </div>
      </div>

      <Suspense fallback={<Skeleton className="h-12 w-64 max-w-full" />}>
        <CollectionOwner ownerPromise={ownerPromise} />
      </Suspense>

      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <CollectionDetails
          childrenPromise={childrenPromise}
          notesPromise={notesPromise}
          view={view}
        />
      </Suspense>
    </>
  )
}
