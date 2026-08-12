"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleProductActiveAction, deleteProductAction } from "@/app/admin/(dashboard)/products/actions";

export function ProductRowActions({
  productId,
  isActive,
}: {
  productId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    startTransition(async () => {
      await toggleProductActiveAction(productId, !isActive);
      router.refresh();
    });
  }

  function handleDelete() {
    if (!window.confirm("確定要刪除此商品嗎？此操作無法復原。")) return;
    startTransition(async () => {
      await deleteProductAction(productId);
      router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <button
        type="button"
        disabled={isPending}
        onClick={handleToggle}
        className="text-muted-foreground hover:text-foreground"
      >
        {isActive ? "下架" : "上架"}
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        className="text-muted-foreground hover:text-accent"
      >
        刪除
      </button>
    </div>
  );
}
