"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { BannerRow } from "@/components/admin/BannerRow";
import { reorderBannersAction } from "@/app/admin/(dashboard)/banners/actions";
import type { Banner } from "@/lib/types/product";

export function BannerList({ banners }: { banners: Banner[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= banners.length) return;
    const next = [...banners];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    startTransition(async () => {
      await reorderBannersAction(next.map((b) => b.id));
      router.refresh();
    });
  }

  if (banners.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">尚無 Banner</p>;
  }

  return (
    <div>
      {banners.map((banner, index) => (
        <BannerRow
          key={banner.id}
          banner={banner}
          isFirst={index === 0}
          isLast={index === banners.length - 1}
          onMove={(direction) => handleMove(index, direction)}
        />
      ))}
    </div>
  );
}
