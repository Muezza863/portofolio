"use client";

import { RouteError } from "@/components/ui/route-error";

export default function AdminError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  return (
    <RouteError
      error={error}
      onRetry={() => (retry ? retry() : reset?.())}
      badgeText="Admin Error"
      title="Unable to load CMS view"
      description="Something went wrong while loading this admin section. Please try again or return to the dashboard."
      secondaryHref="/"
      secondaryLabel="Back to Dashboard"
    />
  );
}
