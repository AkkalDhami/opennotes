import type { ContributorType } from "@/types/contributor"

// Spec section 8 — keep subtle, never a large colored badge.
const CONTRIBUTOR_TYPE_LABEL: Record<ContributorType, string> = {
  STUDENT: "Student",
  TEACHER: "Teacher",
  PROFESSIONAL: "Professional",
  ORGANIZATION: "Organization",
  INDEPENDENT: "Independent Contributor",
}

interface ContributorTypeLabelProps {
  type: ContributorType
  className?: string
}

export function ContributorTypeLabel({
  type,
  className,
}: ContributorTypeLabelProps) {
  return (
    <span className={className ?? "text-sm text-muted-foreground"}>
      {CONTRIBUTOR_TYPE_LABEL[type]}
    </span>
  )
}
