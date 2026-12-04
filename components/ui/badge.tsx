import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { CheckCircle2, FileEdit, Star, Briefcase } from "lucide-react";
import { cn } from "cn";

/**
 * Shared Badge Variants [Ticket T-22]
 * - Radius: 0px (Minimalism & Swiss Style)
 * - Accessible contrast (>= 4.5:1 text contrast on light background)
 * - Status variants MUST be paired with icon + text (never color alone)
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-none border px-2.5 py-1 text-xs font-semibold leading-none whitespace-nowrap select-none",
  {
    variants: {
      variant: {
        default: "border-primary bg-primary text-primary-foreground",
        secondary: "border-secondary bg-secondary text-secondary-foreground",
        accent: "border-accent bg-accent text-accent-foreground",
        outline: "border-input bg-card text-foreground",
        muted: "border-input/60 bg-muted text-muted-foreground",
        draft: "border-input bg-muted text-foreground",
        published: "border-accent bg-card text-accent",
        featured: "border-primary bg-primary text-primary-foreground",
        openToWork: "border-accent bg-card text-accent",
        destructive: "border-destructive bg-destructive text-destructive-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export type StatusBadgeType = "draft" | "published" | "featured" | "open-to-work";

interface StatusBadgeProps extends Omit<BadgeProps, "variant" | "children"> {
  status: StatusBadgeType;
  label?: string;
}

const statusConfig: Record<
  StatusBadgeType,
  {
    variant: VariantProps<typeof badgeVariants>["variant"];
    defaultLabel: string;
    Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  }
> = {
  draft: {
    variant: "draft",
    defaultLabel: "Draft",
    Icon: FileEdit,
  },
  published: {
    variant: "published",
    defaultLabel: "Published",
    Icon: CheckCircle2,
  },
  featured: {
    variant: "featured",
    defaultLabel: "Featured",
    Icon: Star,
  },
  "open-to-work": {
    variant: "openToWork",
    defaultLabel: "Open to Work",
    Icon: Briefcase,
  },
};

/**
 * Accessible Status Badge combining icon (aria-hidden) + text label + border/color [PRD 10.4, T-22, T-23]
 * - "open-to-work" includes a subtle opacity-only pulse dot (.animate-status-pulse) disabled under reduced motion
 */
function StatusBadge({ status, label, className, ...props }: StatusBadgeProps) {
  const { variant, defaultLabel, Icon } = statusConfig[status];

  return (
    <Badge variant={variant} className={className} {...props}>
      {status === "open-to-work" && (
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 bg-accent animate-status-pulse"
        />
      )}
      <Icon aria-hidden={true} className="size-3.5 shrink-0" />
      <span>{label ?? defaultLabel}</span>
    </Badge>
  );
}

export { Badge, StatusBadge, badgeVariants };
