"use client"

import { useTransition } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  CheckIcon,
  Copy01Icon,
  Download01Icon,
  QrCodeIcon,
  Share08Icon,
} from "@hugeicons/core-free-icons"
import toast from "react-hot-toast"

import { APP_NAME } from "@/constants/app.constants"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { QrCode } from "@/components/shared/qr-code"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { useOrigin } from "@/hooks/use-origin"
import { notifyShareResult, useWebShare } from "@/hooks/use-web-share"
import { generateQrWithCaptionDataUrl } from "@/lib/notes/qr"
import { cn } from "@/lib/utils"
import type { ContributorProfile } from "@/types/contributor"

function qrFileName(username: string) {
  const safeUsername = username
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
  return `${safeUsername || "contributor"}-profile-qr.png`
}

export function ContributorQrDialog({
  contributor,
}: {
  contributor: ContributorProfile
}) {
  const origin = useOrigin()
  const shareUrl = origin
    ? `${origin}/contributors/${contributor.username}`
    : ""
  const fileName = qrFileName(contributor.username)
  const [isPending, startTransition] = useTransition()
  const { canShareLink, canShareFiles, share, shareFiles } = useWebShare()
  const { copy, state } = useCopyToClipboard({
    onCopySuccess: () => toast.success("Profile link copied to clipboard"),
    onCopyError: () => toast.error("Couldn't copy the profile link"),
  })
  const isCopied = state === "done"

  async function buildQrImage() {
    const dataUrl = await generateQrWithCaptionDataUrl({
      url: shareUrl,
      title: contributor.name,
      subtitle: `@${contributor.username} · ${APP_NAME}`,
      contributor: {
        name: contributor.name,
        username: contributor.username,
        avatar: contributor.avatarUrl || undefined,
        verified: contributor.isVerified,
      },
    })
    const blob = await (await fetch(dataUrl)).blob()
    return {
      dataUrl,
      file: new File([blob], fileName, { type: "image/png" }),
    }
  }

  function handleDownloadQr() {
    startTransition(async () => {
      try {
        const { dataUrl } = await buildQrImage()
        const link = document.createElement("a")
        link.href = dataUrl
        link.download = fileName
        document.body.appendChild(link)
        link.click()
        link.remove()
      } catch {
        toast.error("Failed to generate the profile QR code image.")
      }
    })
  }

  function handleNativeShare() {
    startTransition(async () => {
      const result = await share({
        url: shareUrl,
        title: `${contributor.name} on ${APP_NAME}`,
        text: `View ${contributor.name}'s contributor profile on ${APP_NAME}.`,
      })
      notifyShareResult(result, { failed: "Couldn't share this profile" })
    })
  }

  function handleShareQrImage() {
    startTransition(async () => {
      try {
        const { file } = await buildQrImage()
        const result = await shareFiles({
          files: [file],
          title: contributor.name,
          text: `Scan to view ${contributor.name}'s profile on ${APP_NAME}.`,
        })
        notifyShareResult(result, {
          unsupported: "This browser can't share images",
          failed: "Couldn't share the profile QR code",
        })
      } catch {
        toast.error("Couldn't share the profile QR code.")
      }
    })
  }

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="outline" size="sm" className="gap-2">
            <HugeiconsIcon
              icon={Share08Icon}
              size={18}
              color="currentColor"
              strokeWidth={2}
            />
            Share Profile
          </Button>
        }
      />

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            Share <span className="font-semibold">{contributor.name}</span>{" "}
            profile
          </DialogTitle>
          <DialogDescription>
            Copy the profile link or scan the QR code to open{" "}
            <span className="font-medium text-foreground">
              {contributor.name}
              &apos;s
            </span>{" "}
            public profile.
          </DialogDescription>
        </DialogHeader>

        {shareUrl ? (
          <QrCode
            value={shareUrl}
            size={250}
            fileName={fileName}
            alt={`QR code linking to ${contributor.name}'s profile`}
            showDownload={false}
          />
        ) : (
          <div className="flex h-64 items-center justify-center rounded-lg border bg-muted/30">
            <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
              <HugeiconsIcon
                icon={QrCodeIcon}
                size={28}
                color="currentColor"
                strokeWidth={1.5}
              />
              Preparing QR code...
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <Input
            readOnly
            value={shareUrl}
            aria-label="Profile share link"
            placeholder="Preparing profile link..."
            onFocus={(event) => event.currentTarget.select()}
          />
          <Button
            variant="outline"
            size="icon"
            aria-label="Copy profile link"
            disabled={!shareUrl}
            className={cn(isCopied && "text-green-500 hover:text-green-500")}
            onClick={() => copy(shareUrl)}
          >
            <HugeiconsIcon
              icon={isCopied ? CheckIcon : Copy01Icon}
              size={16}
              color="currentColor"
              strokeWidth={2}
              className="size-4"
            />
          </Button>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            variant="outline"
            className={cn(
              "hidden w-full gap-2 sm:inline-flex",
              isCopied && "text-green-500 hover:text-green-500"
            )}
            disabled={!shareUrl}
            onClick={() => copy(shareUrl)}
          >
            <HugeiconsIcon
              icon={isCopied ? CheckIcon : Copy01Icon}
              size={16}
              color="currentColor"
              strokeWidth={2}
              className="size-4"
            />
            {isCopied ? "Copied!" : "Copy Link"}
          </Button>

          <Button
            className="w-full gap-2"
            disabled={!shareUrl || isPending}
            onClick={handleDownloadQr}
          >
            <HugeiconsIcon
              icon={Download01Icon}
              size={16}
              color="currentColor"
              strokeWidth={2}
              className="size-4"
            />
            {isPending ? "Generating..." : "Download QR"}
          </Button>

          {canShareLink && (
            <Button
              variant="secondary"
              className="w-full gap-2 sm:col-span-2"
              disabled={!shareUrl || isPending}
              onClick={handleNativeShare}
            >
              <HugeiconsIcon
                icon={Share08Icon}
                size={16}
                color="currentColor"
                strokeWidth={2}
                className="size-4"
              />
              Share via device
            </Button>
          )}

          {canShareFiles && (
            <Button
              variant="outline"
              className="w-full gap-2 sm:col-span-2"
              disabled={!shareUrl || isPending}
              onClick={handleShareQrImage}
            >
              <HugeiconsIcon
                icon={QrCodeIcon}
                size={16}
                color="currentColor"
                strokeWidth={2}
                className="size-4"
              />
              Share QR image
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
