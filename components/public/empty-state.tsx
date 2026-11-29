import Link from "next/link";
import { FolderKanban, ArrowRight } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  icon?: React.ReactNode;
}

/**
 * Reusable Empty State Component for Public Pages [PRD 4.1 PUB-02, Ticket T-16]
 * Displayed when no projects are published or search filters return empty.
 */
export function EmptyState({
  title = "No projects yet",
  description = "Check back soon for new case studies, experiments, and featured work.",
  actionHref,
  actionLabel = "View All Projects",
  icon,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-3xl border border-dashed border-border/80 bg-card/50 backdrop-blur-sm max-w-lg mx-auto">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground mb-4">
        {icon || <FolderKanban className="h-8 w-8 text-muted-foreground/80" />}
      </div>

      <h3 className="text-lg font-bold text-foreground tracking-tight">
        {title}
      </h3>

      <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed max-w-sm">
        {description}
      </p>

      {actionHref && (
        <div className="mt-6">
          <Link
            href={actionHref}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow hover:bg-primary/90 transition-colors"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
