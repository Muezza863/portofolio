"use client";

import { RouteError } from "@/components/ui/route-error";

export default function RootError({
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
      secondaryHref="/"
      secondaryLabel="Back to Home"
    />
  );
}
