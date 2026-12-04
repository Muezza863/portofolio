"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface RouteErrorProps {
  error: unknown;
  onRetry: () => void;
  title?: string;
  description?: string;
  badgeText?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

/**
 * Shared Route Error Recovery UI [Ticket T-29]
 * - Accessible English copy without leaking internal technical details
 * - Clear recovery actions (Try again + navigation home)
 * - Swiss Minimalism styling (0px radius, zero shadows, high contrast)
 */
export function RouteError({
  error,
  onRetry,
  title = "Something went wrong",
  description = "We encountered an unexpected problem while loading this page. Please try again or return to a safe page.",
  badgeText = "Error",
  secondaryHref = "/",
  secondaryLabel = "Back to Home",
}: RouteErrorProps) {
  useEffect(() => {
    console.error("Route error boundary caught:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-[1200px] items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <Card
        variant="outlined"
        padding="lg"
        role="alert"
        className="w-full max-w-lg border-destructive bg-card p-8 text-center sm:p-12"
      >
        <div className="mx-auto mb-6 flex size-16 items-center justify-center border border-destructive/30 bg-destructive/10 text-destructive">
          <AlertTriangle className="size-8" aria-hidden="true" />
        </div>

        <div className="mb-4 flex justify-center">
          <Badge variant="destructive">{badgeText}</Badge>
        </div>

        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>

        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
          {description}
        </p>

        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Button type="button" variant="default" onClick={onRetry}>
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>Try Again</span>
          </Button>

          <Link
            href={secondaryHref}
            className={buttonVariants({ variant: "outline" })}
          >
            <span>{secondaryLabel}</span>
          </Link>
        </div>
      </Card>
    </div>
  );
}
