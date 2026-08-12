"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Grid2x2, Heart, MessageSquareText } from "lucide-react";
import { useFavoriteIds } from "@/lib/hooks/useFavorites";
import { useInquiryItems } from "@/lib/hooks/useInquiry";
import { cn } from "@/lib/utils/cn";

export function MobileBottomNav() {
  const pathname = usePathname();
  const favoriteIds = useFavoriteIds();
  const inquiryItems = useInquiryItems();

  const items = [
    { href: "/", label: "首頁", icon: Home, count: 0 },
    { href: "/products", label: "全部商品", icon: Grid2x2, count: 0 },
    { href: "/favorites", label: "收藏", icon: Heart, count: favoriteIds.length },
    { href: "/inquiry", label: "詢價清單", icon: MessageSquareText, count: inquiryItems.length },
  ];

  return (
    <nav
      aria-label="主要導覽"
      className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-stretch border-t border-border bg-surface sm:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {items.map(({ href, label, icon: Icon, count }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px]",
              active ? "text-foreground" : "text-muted-foreground",
            )}
          >
            <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
            {label}
            {count > 0 && (
              <span className="absolute right-1/2 top-1 translate-x-3.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-medium leading-none text-accent-foreground">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
