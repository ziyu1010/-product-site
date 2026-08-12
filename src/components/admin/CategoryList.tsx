"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { CategoryRow } from "@/components/admin/CategoryRow";
import { reorderCategoriesAction } from "@/app/admin/(dashboard)/categories/actions";
import type { Category } from "@/lib/types/product";

export function CategoryList({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return;
    const next = [...categories];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    startTransition(async () => {
      await reorderCategoriesAction(next.map((c) => c.id));
      router.refresh();
    });
  }

  if (categories.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">尚無分類</p>;
  }

  return (
    <div>
      {categories.map((category, index) => (
        <CategoryRow
          key={category.id}
          category={category}
          isFirst={index === 0}
          isLast={index === categories.length - 1}
          onMove={(direction) => handleMove(index, direction)}
        />
      ))}
    </div>
  );
}
