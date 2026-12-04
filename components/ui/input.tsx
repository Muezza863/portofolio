import * as React from "react";
import { Input as InputPrimitive } from "@base-ui/react/input";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

/**
 * Shared Input Variants [Ticket T-22]
 * - Uses border-input (--color-muted-foreground / #475569, >= 3:1 contrast) instead of --color-border
 * - Radius: 0px (rounded-none), zero shadows
 * - Minimum touch height: 44px (min-h-11), base 16px text to prevent iOS zoom
 */
const inputVariants = cva(
  "flex w-full min-h-11 rounded-none border bg-card px-3.5 py-2 text-base text-foreground shadow-none transition-colors duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive",
  {
    variants: {
      variant: {
        default: "border-input focus-visible:border-primary",
        error: "border-destructive focus-visible:ring-destructive",
      },
      inputSize: {
        default: "min-h-11 text-base",
        compact: "min-h-11 text-base md:text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      inputSize: "default",
    },
  }
);

export interface InputProps
  extends Omit<InputPrimitive.Props, "size">,
    VariantProps<typeof inputVariants> {
  error?: boolean;
}

function Input({
  className,
  variant,
  inputSize,
  error = false,
  type = "text",
  ...props
}: InputProps) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      aria-invalid={error || props["aria-invalid"] ? true : undefined}
      className={cn(
        inputVariants({
          variant: error ? "error" : variant,
          inputSize,
        }),
        className
      )}
      {...props}
    />
  );
}

export { Input, inputVariants };
