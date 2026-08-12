"use client";

import Link from "next/link";
import { Heart, MessageSquareText } from "lucide-react";
import { useFavoriteIds } from "@/lib/hooks/useFavorites";
import { useInquiryItems } from "@/lib/hooks/useInquiry";

function IconLink({
  href,
  count,
  label,
  children,
}: {
  href: string;
  count: number;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-md text-brand-foreground hover:bg-brand-foreground/10"
    >
      {children}
      {count > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-medium leading-none text-accent-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

export function HeaderIcons() {
  const favoriteIds = useFavoriteIds();
  const inquiryItems = useInquiryItems();

  return (
    <div className="flex items-center gap-1">
      <IconLink href="/favorites" count={favoriteIds.length} label="收藏清單">
        <Heart className="h-5 w-5" />
      </IconLink>
      <IconLink href="/inquiry" count={inquiryItems.length} label="詢價清單">
        <MessageSquareText className="h-5 w-5" />
      </IconLink>
    </div>
  );
}
