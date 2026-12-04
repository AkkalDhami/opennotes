import Link from "next/link"
import { PublicContributor, PublicNote } from "@/types/note"
import { cn } from "@/lib/utils"
import { Link04Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { SubHeading } from "@/components/ui/sub-heading"
import { sliceContent } from "@/utils/slice-content"
import { NoteCard } from "./note-card"
import { buttonVariants } from "@/components/ui/button"
import { VerifiedUserAvatar } from "../shared/verified-user-avatar"

interface ContributorPreviewProps {
  contributor: PublicContributor
  notes?: PublicNote[]
}

export function ContributorPreview({
  contributor,
  notes,
}: ContributorPreviewProps) {
  return (
    <div className="space-y-4 self-start sm:p-4 lg:sticky lg:top-24 lg:w-full lg:max-w-84 lg:shadow-[0px_0px_50px_1px_#00000024] dark:lg:shadow-[0px_0px_50px_1px_#ffffff24]">
      <SubHeading as="h3">Contributor Profile</SubHeading>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <VerifiedUserAvatar
              displayName={contributor.name}
              avatarUrl={contributor.avatarUrl}
              size="md"
            />
          </div>
          <div className="lg:min-w-0">
            <Link
              href={`/contributors/${contributor.username}`}
              className="flex flex-wrap items-center gap-3 truncate text-lg font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
            >
              {contributor.name}

              <HugeiconsIcon
                icon={Link04Icon}
                size={24}
                color="currentColor"
                strokeWidth={2}
              />
            </Link>
            <p className="block truncate text-base text-muted-foreground">
              @{contributor.username}
              {typeof contributor.publishedNoteCount === "number" &&
                ` · ${contributor.publishedNoteCount} note${
                  contributor.publishedNoteCount === 1 ? "" : "s"
                }`}
            </p>
          </div>
        </div>

        <Link
          href={`/contributors/${contributor.username}`}
          className={cn(
            buttonVariants({
              variant: "default",
            }),
            "w-full"
          )}
        >
          View Profile
        </Link>
      </div>

      {notes && notes?.length > 0 && (
        <div className="scroll-fade-y scrollbar-none space-y-6 overflow-y-auto pb-3 lg:max-h-140">
          <SubHeading as="h3" className="mb-4">
            More from {sliceContent(contributor.name)}:
          </SubHeading>

          <div className="columns-1 gap-4">
            {notes?.map((note) => (
              <NoteCard key={note.id} note={note} isOwner />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
