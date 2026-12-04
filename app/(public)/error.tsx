"use client";

import { RouteError } from "@/components/ui/route-error";

export default function PublicError({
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
      title="Unable to load page"
      description="This portfolio page could not be loaded right now. Please try again or return to the homepage."
      secondaryHref="/"
      secondaryLabel="Back to Home"
    />
  );
}
