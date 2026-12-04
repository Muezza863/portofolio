import Link from "next/link";
import { FolderKanban, ArrowRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

/**
 * Reusable Empty State Component for Public Pages [PRD 4.1 PUB-02, Ticket T-16, T-25, T-26]
 * - Radius 0px, zero shadows, crisp dashed border-input (#475569)
 * - Supports both Link navigation (actionHref) and interactive callbacks (onAction, e.g. Clear filters)
 */
export function EmptyState({
  title = "No projects yet",
  description = "Check back soon for new case studies, experiments, and featured work.",
  actionHref,
  actionLabel = "View All Projects",
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-none border border-dashed border-input bg-card max-w-lg mx-auto">
      <div className="flex size-16 items-center justify-center rounded-none border border-border bg-muted text-muted-foreground mb-4">
        {icon || <FolderKanban aria-hidden="true" className="size-8" />}
      </div>

      <h3 className="font-heading text-lg font-bold text-foreground tracking-tight">
        {title}
      </h3>

      <p className="mt-2 text-base text-muted-foreground leading-relaxed max-w-sm">
        {description}
      </p>

      {(onAction || actionHref) && (
        <div className="mt-6">
          {onAction ? (
            <Button type="button" variant="default" size="default" onClick={onAction}>
              <span>{actionLabel}</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          ) : actionHref ? (
            <Link
              href={actionHref}
              className={cn(
                buttonVariants({ variant: "default", size: "default" })
              )}
            >
              <span>{actionLabel}</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
