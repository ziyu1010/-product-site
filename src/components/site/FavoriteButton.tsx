"use client";

import { Heart } from "lucide-react";
import { useIsFavorite, toggleFavorite } from "@/lib/hooks/useFavorites";
import { cn } from "@/lib/utils/cn";

export function FavoriteButton({
  productId,
  className,
}: {
  productId: string;
  className?: string;
}) {
  const active = useIsFavorite(productId);

  return (
    <button
      type="button"
      aria-label={active ? "取消收藏" : "加入收藏"}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(productId);
      }}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-surface",
        className,
      )}
    >
      <Heart className={cn("h-4 w-4", active && "fill-accent text-accent")} />
    </button>
  );
}
