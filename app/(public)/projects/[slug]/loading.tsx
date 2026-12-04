import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectDetailLoading() {
  return (
    <div
      role="status"
      aria-label="Loading project case study"
      className="mx-auto max-w-[1200px] space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <Skeleton variant="button" className="w-40" />

      <div className="max-w-3xl space-y-4 border-b border-border pb-8">
        <Skeleton className="h-6 w-28" />
        <Skeleton variant="heading" className="h-12 w-full max-w-xl" />
        <Skeleton variant="text" className="h-5 w-full max-w-2xl" />
        <div className="flex flex-wrap gap-3 pt-2">
          <Skeleton variant="button" className="w-36" />
          <Skeleton variant="button" className="w-36" />
        </div>
      </div>

      <Skeleton
        variant="card"
        className="aspect-video h-auto w-full border border-border"
      />

      <div className="max-w-[72ch] space-y-4 pt-4">
        <Skeleton className="h-7 w-1/2" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </div>
  );
}
