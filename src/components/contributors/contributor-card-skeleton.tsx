import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export function ContributorCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex min-w-60 flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-6",
        className
      )}
      aria-hidden="true"
    >
      <Skeleton className="size-22 rounded-full" />
      <div className="flex flex-col items-center gap-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-3.5 w-20" />
      </div>
      <Skeleton className="h-3.5 w-24" />
      <Skeleton className="h-3.5 w-20" />
    </div>
  )
}
