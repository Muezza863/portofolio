"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

/**
 * Shared Tabs Component [Ticket T-22]
 * - Built on @base-ui/react/tabs (accessible arrow-key nav & ARIA roles)
 * - Radius: 0px (rounded-none), zero shadows
 * - Minimum touch height: min-h-11 (44px) per tab trigger
 */
const Tabs = TabsPrimitive.Root;

const tabsListVariants = cva(
  "inline-flex items-center gap-2 rounded-none",
  {
    variants: {
      variant: {
        default: "border border-input bg-muted p-1",
        underline: "border-b border-border bg-transparent p-0",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface TabsListProps
  extends TabsPrimitive.List.Props,
    VariantProps<typeof tabsListVariants> {}

function TabsList({ className, variant, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

const tabsTriggerVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-none px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "border border-transparent text-muted-foreground hover:text-foreground data-[active]:border-input data-[active]:bg-card data-[active]:text-foreground data-[active]:font-semibold",
        underline:
          "border-b-2 border-transparent text-muted-foreground hover:text-foreground data-[active]:border-primary data-[active]:text-foreground data-[active]:font-semibold",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface TabsTriggerProps
  extends TabsPrimitive.Tab.Props,
    VariantProps<typeof tabsTriggerVariants> {}

function TabsTrigger({ className, variant, ...props }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(tabsTriggerVariants({ variant }), className)}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className
      )}
      {...props}
    />
  );
}

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  tabsListVariants,
  tabsTriggerVariants,
};
