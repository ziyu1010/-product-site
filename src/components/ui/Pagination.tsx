import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export function Pagination({
  page,
  totalPages,
  searchParams,
  basePath = "/products",
}: {
  page: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
  basePath?: string;
}) {
  if (totalPages <= 1) return null;

  function hrefFor(targetPage: number) {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value && key !== "page") params.set(key, value);
    });
    if (targetPage > 1) params.set("page", String(targetPage));
    return `${basePath}${params.toString() ? `?${params.toString()}` : ""}`;
  }

  return (
    <nav aria-label="分頁" className="mt-8 flex items-center justify-center gap-2">
      <Link
        href={hrefFor(page - 1)}
        aria-disabled={page <= 1}
        className={cn(
          "rounded-md border border-border px-3 py-1.5 text-sm",
          page <= 1 ? "pointer-events-none opacity-40" : "hover:bg-surface-muted",
        )}
      >
        上一頁
      </Link>
      <span className="text-sm text-muted-foreground">
        第 {page} / {totalPages} 頁
      </span>
      <Link
        href={hrefFor(page + 1)}
        aria-disabled={page >= totalPages}
        className={cn(
          "rounded-md border border-border px-3 py-1.5 text-sm",
          page >= totalPages ? "pointer-events-none opacity-40" : "hover:bg-surface-muted",
        )}
      >
        下一頁
      </Link>
    </nav>
  );
}
