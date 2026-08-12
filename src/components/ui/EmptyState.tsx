import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function EmptyState({
  icon: Icon,
  title,
  className,
}: {
  icon: LucideIcon;
  title: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 py-16 text-center", className)}>
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary/12 text-secondary">
        <Icon className="h-7 w-7" />
      </span>
      <p className="text-sm text-muted-foreground">{title}</p>
    </div>
  );
}
