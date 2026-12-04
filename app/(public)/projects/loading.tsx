import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PublicProjectsLoading() {
  return (
    <div
      role="status"
      aria-label="Loading projects directory"
      className="mx-auto max-w-[1200px] space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="max-w-3xl space-y-3 border-b border-border pb-8">
        <Skeleton className="h-4 w-36" />
        <Skeleton variant="heading" className="h-11 w-56" />
        <Skeleton variant="text" className="h-5 w-full max-w-xl" />
      </div>

      <Card variant="outlined" padding="md" className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-11 w-24" />
          <Skeleton className="h-11 w-28" />
          <Skeleton className="h-11 w-32" />
          <Skeleton className="h-11 w-24" />
        </div>
        <Skeleton className="h-4 w-32" />
      </Card>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        {[0, 1, 2, 3].map((item) => (
          <Card
            key={item}
            variant="outlined"
            padding="none"
            className="overflow-hidden md:col-span-6"
          >
            <Skeleton variant="card" className="aspect-video h-auto border-0" />
            <div className="space-y-3 p-6">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
