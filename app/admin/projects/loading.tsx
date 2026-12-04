import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminProjectsLoading() {
  return (
    <div
      role="status"
      aria-label="Loading admin projects"
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton variant="heading" className="h-9 w-40" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton variant="button" className="w-36" />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-11 w-20" />
          <Skeleton className="h-11 w-28" />
          <Skeleton className="h-11 w-24" />
        </div>
        <Skeleton className="h-11 w-full sm:w-80" />
      </div>

      <Card variant="outlined" padding="md" className="space-y-3">
        {[0, 1, 2, 3, 4].map((row) => (
          <Skeleton key={row} className="h-16 w-full" />
        ))}
      </Card>
    </div>
  );
}
