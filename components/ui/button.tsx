import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "cn";

/**
 * Shared Button Variants [Ticket T-22, Minimalism & Swiss Style]
 * - Radius: 0px (rounded-none), zero shadows
 * - Touch targets: min-h-11 (44px) for all interactive buttons
 * - States: default, hover (200ms), focus-visible (3:1+ ring), active, disabled, loading
 * - Light mode only (no dark:* rules)
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-none border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] [transition-duration:var(--motion-duration-hover)] [transition-timing-function:var(--motion-ease-standard)] cursor-pointer outline-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-px motion-reduce:transition-none motion-reduce:active:translate-y-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-primary bg-primary text-primary-foreground hover:bg-secondary hover:border-secondary",
        accent:
          "border-accent bg-accent text-accent-foreground hover:bg-accent/90",
        secondary:
          "border-secondary bg-secondary text-secondary-foreground hover:bg-primary hover:border-primary",
        outline:
          "border-input bg-card text-foreground hover:bg-muted hover:border-primary aria-expanded:bg-muted",
        ghost:
          "border-transparent bg-transparent text-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-destructive",
        link: "border-transparent bg-transparent text-accent underline-offset-4 hover:underline min-h-0 px-0 py-0",
      },
      size: {
        default: "min-h-11 px-5 py-2.5 text-sm",
        sm: "min-h-11 px-4 py-2 text-xs",
        lg: "min-h-12 px-6 py-3 text-base",
        icon: "size-11 p-0",
        "icon-sm": "min-h-11 min-w-11 size-11 p-0",
        "icon-lg": "size-12 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends ButtonPrimitive.Props,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

function Button({
  className,
  variant = "default",
  size = "default",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading && (
        <Loader2
          aria-hidden="true"
          className="size-4 animate-spin motion-reduce:animate-none"
        />
      )}
      {children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
