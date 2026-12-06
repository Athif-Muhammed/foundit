"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-border bg-secondary-foreground/10 text-secondary-foreground",
        secondary: "border-border bg-secondary-foreground/10 text-secondary-foreground",
        destructive: "border-destructive/50 text-destructive dark:border-destructive",
        outline: "text-foreground",
        success: "border-found/50 bg-found/10 text-found",
        warning: "border-lost/50 bg-lost/10 text-lost",
        pending: "border-secondary-foreground/50 bg-secondary-foreground/10 text-secondary-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "pending";
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ variant }), className)}
        {...props}
      />
    );
  },
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
