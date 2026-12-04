import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function PublicHomeLoading() {
  return (
    <div
      role="status"
      aria-label="Loading portfolio homepage"
      className="mx-auto max-w-[1200px] space-y-16 px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      {/* Hero Skeleton */}
      <div className="grid grid-cols-1 gap-10 border-b border-border pb-16 md:grid-cols-12 md:items-center">
        <div className="space-y-6 md:col-span-7">
          <Skeleton className="h-6 w-36" />
          <Skeleton variant="heading" className="h-12 w-full max-w-md" />
          <Skeleton variant="text" className="h-6 w-4/5" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-full max-w-xl" />
            <Skeleton className="h-4 w-5/6 max-w-lg" />
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Skeleton variant="button" className="w-40" />
            <Skeleton variant="button" className="w-32" />
          </div>
        </div>
        <div className="md:col-span-5 md:flex md:justify-end">
          <Skeleton
            variant="avatar"
            className="h-64 w-64 sm:h-72 sm:w-72"
          />
        </div>
      </div>

      {/* Featured Projects Skeleton */}
      <div className="space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton variant="heading" className="h-9 w-64" />
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {[0, 1, 2].map((item) => (
            <Card
              key={item}
              variant="outlined"
              padding="none"
              className="overflow-hidden md:col-span-4"
            >
              <Skeleton variant="card" className="aspect-video h-auto border-0" />
              <div className="space-y-3 p-6">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
