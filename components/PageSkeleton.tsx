import Skeleton from "@/components/Skeleton";
import { cn } from "@/lib/cn";

type SkeletonVariant = "home" | "search" | "library" | "detail" | "profile";

function CardGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-lg bg-surface p-3">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="mt-3 h-4 w-3/4" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

function HeadingSkeleton() {
  return (
    <div>
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-3 h-10 w-64 max-w-[80%]" />
      <Skeleton className="mt-3 h-4 w-80 max-w-full" />
    </div>
  );
}

interface PageSkeletonProps {
  variant: SkeletonVariant;
  className?: string;
}

/** First-load placeholder shown for about 500ms while persisted state and local data settle. */
export default function PageSkeleton({ variant, className }: PageSkeletonProps) {
  return (
    <div role="status" aria-live="polite" aria-label="Loading content" className={cn("space-y-10", className)}>
      {variant === "home" ? (
        <>
          <HeadingSkeleton />
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-[76px] w-64 shrink-0" />
            ))}
          </div>
          <div>
            <Skeleton className="mb-5 h-6 w-40" />
            <CardGridSkeleton />
          </div>
        </>
      ) : null}

      {variant === "search" ? (
        <>
          <HeadingSkeleton />
          <Skeleton className="h-12 w-full rounded-full md:h-14" />
          <div className="flex gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-11 w-24 rounded-full md:h-9" />
            ))}
          </div>
          <div>
            <Skeleton className="mb-5 h-6 w-36" />
            <CardGridSkeleton count={8} />
          </div>
        </>
      ) : null}

      {variant === "library" ? (
        <>
          <HeadingSkeleton />
          <div className="flex gap-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-11 w-28 rounded-full" />
            ))}
          </div>
          <CardGridSkeleton count={6} />
        </>
      ) : null}

      {variant === "profile" ? (
        <>
          <div className="overflow-hidden rounded-2xl bg-surface">
            <Skeleton className="h-36 w-full rounded-none sm:h-44 md:h-56" />
            <div className="px-5 pb-6 md:px-8 md:pb-8">
              <Skeleton className="-mt-12 h-24 w-24 rounded-full sm:-mt-16 sm:h-32 sm:w-32" />
              <Skeleton className="mt-4 h-9 w-64 max-w-[80%]" />
              <Skeleton className="mt-2 h-4 w-36" />
              <Skeleton className="mt-4 h-4 w-full max-w-xl" />
              <div className="mt-5 flex gap-2">
                <Skeleton className="h-9 w-36 rounded-full" />
                <Skeleton className="h-9 w-28 rounded-full" />
                <Skeleton className="h-9 w-24 rounded-full" />
              </div>
            </div>
          </div>
          <div>
            <Skeleton className="mb-5 h-6 w-44" />
            <CardGridSkeleton />
          </div>
        </>
      ) : null}

      {variant === "detail" ? (
        <>
          <div className="flex flex-col gap-5 rounded-xl bg-surface p-4 md:flex-row md:items-end md:gap-6 md:p-6">
            <Skeleton className="h-40 w-40 shrink-0 md:h-52 md:w-52" />
            <div className="w-full flex-1">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="mt-3 h-10 w-3/4 md:h-14" />
              <Skeleton className="mt-4 h-4 w-2/3" />
              <Skeleton className="mt-3 h-4 w-48" />
              <Skeleton className="mt-5 h-12 w-32 rounded-full" />
            </div>
          </div>
          <div className="space-y-2 rounded-xl bg-surface p-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 px-2 py-2">
                <Skeleton className="h-4 w-5" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="hidden h-4 w-32 md:block" />
                <Skeleton className="h-4 w-10" />
              </div>
            ))}
          </div>
        </>
      ) : null}
      <span className="sr-only">Loading…</span>
    </div>
  );
}
