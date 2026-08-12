import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type BadgeVariant =
  | "new"
  | "hot"
  | "sale"
  | "in_stock"
  | "low_stock"
  | "out_of_stock"
  | "default";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  new: "bg-secondary text-secondary-foreground",
  hot: "bg-accent text-accent-foreground",
  sale: "bg-accent text-accent-foreground",
  in_stock: "bg-secondary/15 text-secondary",
  low_stock: "bg-warning/15 text-warning",
  out_of_stock: "bg-muted-foreground/15 text-muted-foreground",
  default: "bg-surface-muted text-foreground",
};

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-xs font-medium leading-none",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
