import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

/**
 * Shared Skeleton Loader Variants [Ticket T-22]
 * - Radius: 0px (Minimalism & Swiss Style)
 * - Respects prefers-reduced-motion via motion-reduce:animate-none
 */
const skeletonVariants = cva(
  "rounded-none bg-muted animate-pulse motion-reduce:animate-none",
  {
    variants: {
      variant: {
        default: "h-4 w-full",
        text: "h-4 w-3/4",
        heading: "h-8 w-1/2",
        card: "h-56 w-full border border-border",
        avatar: "size-24 border border-border",
        button: "h-11 w-32",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface SkeletonProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof skeletonVariants> {}

function Skeleton({ className, variant, ...props }: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(skeletonVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Skeleton, skeletonVariants };
