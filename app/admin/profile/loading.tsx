import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminProfileLoading() {
  return (
    <div
      role="status"
      aria-label="Loading profile settings"
      className="max-w-4xl space-y-8"
    >
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton variant="heading" className="h-8 w-52" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton variant="button" className="w-36" />
      </div>

      <Card variant="outlined" padding="lg" className="space-y-6">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-28 w-full" />
      </Card>

      <Card variant="outlined" padding="lg" className="space-y-6">
        <Skeleton className="h-6 w-48" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      </Card>
    </div>
  );
}
