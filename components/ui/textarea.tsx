import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

/**
 * Shared Textarea Variants [Ticket T-22]
 * - Uses border-input (--color-muted-foreground / #475569, >= 3:1 contrast)
 * - Radius: 0px (rounded-none), zero shadows
 * - Base 16px font on mobile to avoid iOS zoom
 */
const textareaVariants = cva(
  "flex w-full min-h-[120px] rounded-none border bg-card px-3.5 py-2.5 text-base text-foreground shadow-none transition-colors duration-200 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive",
  {
    variants: {
      variant: {
        default: "border-input focus-visible:border-primary",
        error: "border-destructive focus-visible:ring-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    VariantProps<typeof textareaVariants> {
  error?: boolean;
}

function Textarea({
  className,
  variant,
  error = false,
  ...props
}: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      aria-invalid={error || props["aria-invalid"] ? true : undefined}
      className={cn(
        textareaVariants({ variant: error ? "error" : variant }),
        className
      )}
      {...props}
    />
  );
}

export { Textarea, textareaVariants };
