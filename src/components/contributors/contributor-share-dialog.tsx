import type { ContributorProfile } from "@/types/contributor"

import { ContributorQrDialog } from "./contributor-qr-dialog"

export function ContributorShareDialog({
  contributor,
}: {
  contributor: ContributorProfile
}) {
  return <ContributorQrDialog contributor={contributor} />
}
