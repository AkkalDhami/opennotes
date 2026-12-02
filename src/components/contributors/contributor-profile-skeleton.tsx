import { Skeleton } from "@/components/ui/skeleton"

export function ContributorHeroSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="relative h-36 sm:h-48 lg:h-56">
          <Skeleton className="h-full w-full rounded-none" />
          <Skeleton className="absolute right-4 bottom-4 h-9 w-28 rounded-md sm:right-6" />
        </div>
        <div className="px-5 pb-6 sm:px-7 sm:pb-7 lg:px-8">
          <div className="-mt-10 flex items-end justify-between gap-4 sm:-mt-12">
            <Skeleton className="size-24 shrink-0 rounded-full ring-4 ring-card sm:size-28" />
            <Skeleton className="mb-1 h-7 w-24 rounded-full" />
          </div>
          <div className="mt-4 space-y-5">
            <div className="space-y-2">
              <Skeleton className="h-8 w-48 max-w-full" />
              <Skeleton className="h-4 w-40" />
            </div>
            <Skeleton className="h-4 w-full max-w-2xl" />
            <div className="flex flex-wrap gap-6 border-t border-border/60 pt-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="flex items-center gap-2.5">
                  <Skeleton className="size-8 shrink-0 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Skeleton className="h-32 w-full rounded-xl" />

      <div className="overflow-hidden rounded-xl border bg-card">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex min-h-18 items-center gap-4 border-b border-border px-4 py-3 last:border-b-0 sm:gap-5 sm:px-6"
          >
            <Skeleton className="size-3 w-4" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="ml-auto h-4 w-28 max-w-[40%]" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function ContributorStatsSkeleton() {
  return (
    <section className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex flex-col gap-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-7 w-12" />
          </div>
        ))}
      </div>
      <Skeleton className="h-5 w-64 max-w-full" />
    </section>
  )
}

export function ContributorOverviewSkeleton() {
  return (
    <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <Skeleton className="h-96 w-full rounded-xl" />
      <Skeleton className="h-96 w-full rounded-xl" />
    </div>
  )
}

export function ContributorActivitySkeleton() {
  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-xl border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <Skeleton className="h-10 w-64 max-w-full" />
      </div>
      <Skeleton className="h-56 w-full" />
    </section>
  )
}

export function ContributorBadgesSkeleton() {
  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-xl border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-12 w-full sm:w-52" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-28 w-full rounded-xl" />
        ))}
      </div>
    </section>
  )
}

export function ContributorContentSkeleton() {
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </div>
        <Skeleton className="h-9 w-full rounded-md sm:w-44" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-64 w-full rounded-xl" />
        ))}
      </div>
    </section>
  )
}

export function ContributorSubjectsSkeleton() {
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-4 sm:p-6">
      <div className="space-y-2">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-8 w-28 rounded-full" />
        ))}
      </div>
    </section>
  )
}

export function ContributorCtaSkeleton() {
  return <Skeleton className="h-32 w-full rounded-xl" />
}

export function ContributorProfileSkeleton() {
  return (
    <div className="flex flex-col gap-10">
      <ContributorHeroSkeleton />
      <ContributorStatsSkeleton />
      <ContributorOverviewSkeleton />
      <ContributorActivitySkeleton />
      <ContributorContentSkeleton />
      <ContributorSubjectsSkeleton />
      <ContributorBadgesSkeleton />
      <ContributorCtaSkeleton />
    </div>
  )
}
