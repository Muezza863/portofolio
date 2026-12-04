import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Check } from "lucide-react";
import { cn } from "cn";

/**
 * Shared Filter Chip Variants [Ticket T-22, T-23]
 * - Radius: 0px (Minimalism & Swiss Style)
 * - Touch target: min-h-11 (44px height)
 * - Cancellable transitions: CSS transitions retarget immediately on rapid clicks;
 *   semantic state (aria-pressed) never waits on transitionend/animationend
 * - Visible focus ring (>= 3:1 contrast)
 */
const chipVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-none border font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] [transition-duration:var(--motion-duration-hover)] [transition-timing-function:var(--motion-ease-out)] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        filter: "",
        tag: "",
      },
      selected: {
        false:
          "border-input bg-card text-foreground hover:bg-muted hover:border-primary",
        true: "border-primary bg-primary text-primary-foreground hover:bg-secondary hover:border-secondary",
      },
      size: {
        default: "min-h-11 px-4 py-2 text-sm",
        compact: "min-h-11 px-3 py-2 text-xs",
      },
    },
    defaultVariants: {
      variant: "filter",
      selected: false,
      size: "default",
    },
  }
);

export interface FilterChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof chipVariants> {
  pressed?: boolean;
  showCheckIcon?: boolean;
}

function FilterChip({
  className,
  variant = "filter",
  size = "default",
  pressed = false,
  showCheckIcon = true,
  children,
  ...props
}: FilterChipProps) {
  return (
    <button
      type="button"
      data-slot="filter-chip"
      aria-pressed={pressed}
      className={cn(
        chipVariants({ variant, selected: pressed, size }),
        className
      )}
      {...props}
    >
      {pressed && showCheckIcon && (
        <Check aria-hidden="true" className="size-3.5 shrink-0" />
      )}
      <span className="min-w-0 whitespace-nowrap truncate max-w-[200px]">
        {children}
      </span>
    </button>
  );
}

export { FilterChip, chipVariants };
