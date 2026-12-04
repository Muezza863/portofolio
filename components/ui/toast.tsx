"use client";

import * as React from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { cva, type VariantProps } from "class-variance-authority";
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from "lucide-react";
import { cn } from "cn";

/**
 * Shared Toast Notification System [Ticket T-22]
 * - Built on @base-ui/react/toast
 * - Radius: 0px (rounded-none), zero shadows, crisp border
 * - Always combines icon (aria-hidden) + text + accessible dismiss button (>= 44x44px)
 */
const toastVariants = cva(
  "pointer-events-auto relative flex w-full items-start gap-3 rounded-none border bg-card p-4 text-card-foreground shadow-none transition-[opacity,transform] [transition-duration:var(--motion-duration-enter)] [transition-timing-function:var(--motion-ease-out)] data-[starting-style]:opacity-0 data-[starting-style]:translate-y-2 data-[ending-style]:opacity-0 data-[ending-style]:[transition-duration:var(--motion-duration-exit)] data-[ending-style]:[transition-timing-function:var(--motion-ease-exit)] motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "border-input",
        success: "border-accent",
        error: "border-destructive",
        warning: "border-primary",
        info: "border-accent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export type ToastVariant = NonNullable<
  VariantProps<typeof toastVariants>["variant"]
>;

function ToastStatusIcon({ variant }: { variant: ToastVariant }) {
  switch (variant) {
    case "success":
      return (
        <CheckCircle2
          aria-hidden="true"
          className="size-5 shrink-0 text-accent mt-0.5"
        />
      );
    case "error":
      return (
        <AlertCircle
          aria-hidden="true"
          className="size-5 shrink-0 text-destructive mt-0.5"
        />
      );
    case "warning":
      return (
        <AlertTriangle
          aria-hidden="true"
          className="size-5 shrink-0 text-foreground mt-0.5"
        />
      );
    case "info":
      return (
        <Info
          aria-hidden="true"
          className="size-5 shrink-0 text-accent mt-0.5"
        />
      );
    default:
      return (
        <Info
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground mt-0.5"
        />
      );
  }
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager();

  return (
    <ToastPrimitive.Portal>
      <ToastPrimitive.Viewport
        aria-label="Notifications"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
      >
        {toasts.map((toast) => {
          const variant = (
            toast.type &&
            ["default", "success", "error", "warning", "info"].includes(toast.type)
              ? toast.type
              : "default"
          ) as ToastVariant;

          return (
            <ToastPrimitive.Root
              key={toast.id}
              toast={toast}
              className={cn(toastVariants({ variant }))}
            >
              <ToastStatusIcon variant={variant} />

              <ToastPrimitive.Content className="flex-1 min-w-0 space-y-1">
                {toast.title && (
                  <ToastPrimitive.Title className="text-sm font-semibold text-foreground leading-tight">
                    {toast.title}
                  </ToastPrimitive.Title>
                )}
                {toast.description && (
                  <ToastPrimitive.Description className="text-xs text-muted-foreground leading-relaxed">
                    {toast.description}
                  </ToastPrimitive.Description>
                )}
              </ToastPrimitive.Content>

              <ToastPrimitive.Close
                aria-label="Dismiss notification"
                className="inline-flex size-11 -mt-2 -mr-2 shrink-0 items-center justify-center rounded-none text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
              >
                <X aria-hidden="true" className="size-4" />
              </ToastPrimitive.Close>
            </ToastPrimitive.Root>
          );
        })}
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  );
}

export function AppToastProvider({
  children,
  timeout = 5000,
  limit = 3,
}: {
  children: React.ReactNode;
  timeout?: number;
  limit?: number;
}) {
  return (
    <ToastPrimitive.Provider timeout={timeout} limit={limit}>
      {children}
      <ToastList />
    </ToastPrimitive.Provider>
  );
}

export interface ShowToastOptions {
  title: string;
  description?: string;
  type?: ToastVariant;
  timeout?: number;
}

export function useToast() {
  const manager = ToastPrimitive.useToastManager();

  const toast = React.useCallback(
    ({ title, description, type = "default", timeout }: ShowToastOptions) => {
      return manager.add({
        title,
        description,
        type,
        timeout,
        priority: type === "error" ? "high" : "low",
      });
    },
    [manager]
  );

  return {
    toast,
    dismiss: manager.close,
    toasts: manager.toasts,
  };
}

export { toastVariants };
