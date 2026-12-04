"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "cn";

/**
 * Shared Dialog / Modal Component [Ticket T-22]
 * - Built on @base-ui/react/dialog (handles focus trap, ESC key, scroll lock, and focus restoration)
 * - Radius: 0px (rounded-none), zero shadows, crisp border-input (#475569)
 * - Close icon button meets >= 44x44px touch target with aria-label
 */
const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;

function DialogBackdrop({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-backdrop"
      className={cn(
        "fixed inset-0 z-50 bg-foreground/50 transition-opacity [transition-duration:var(--motion-duration-enter)] [transition-timing-function:var(--motion-ease-out)] data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:[transition-duration:var(--motion-duration-exit)] data-[ending-style]:[transition-timing-function:var(--motion-ease-exit)] motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  );
}

const dialogPopupVariants = cva(
  "relative z-50 w-full rounded-none border border-input bg-card p-6 text-card-foreground shadow-none outline-none transition-[opacity,transform] [transition-duration:var(--motion-duration-enter)] [transition-timing-function:var(--motion-ease-out)] data-[starting-style]:opacity-0 data-[starting-style]:translate-y-1 data-[ending-style]:opacity-0 data-[ending-style]:[transition-duration:var(--motion-duration-exit)] data-[ending-style]:[transition-timing-function:var(--motion-ease-exit)] motion-reduce:transition-none",
  {
    variants: {
      size: {
        sm: "max-w-md",
        md: "max-w-lg",
        lg: "max-w-2xl",
        xl: "max-w-4xl",
      },
      tone: {
        default: "border-input",
        destructive: "border-destructive",
      },
    },
    defaultVariants: {
      size: "md",
      tone: "default",
    },
  }
);

export interface DialogContentProps
  extends DialogPrimitive.Popup.Props,
    VariantProps<typeof dialogPopupVariants> {
  showCloseButton?: boolean;
}

function DialogContent({
  className,
  size,
  tone,
  showCloseButton = true,
  children,
  ...props
}: DialogContentProps) {
  return (
    <DialogPortal>
      <DialogBackdrop />
      <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        <DialogPrimitive.Popup
          data-slot="dialog-content"
          className={cn(dialogPopupVariants({ size, tone }), className)}
          {...props}
        >
          {children}
          {showCloseButton && (
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-none border border-transparent text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-pointer"
            >
              <X aria-hidden="true" className="size-4" />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPortal>
  );
}

function DialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col space-y-2 pr-10", className)}
      {...props}
    />
  );
}

function DialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "mt-6 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2",
        className
      )}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-lg font-bold leading-snug text-foreground",
        className
      )}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground leading-relaxed", className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogBackdrop,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
  dialogPopupVariants,
};
