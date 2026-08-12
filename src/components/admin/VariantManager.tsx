"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, ArrowDown, Pencil, Trash2, X, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import {
  createVariantAction,
  updateVariantAction,
  toggleVariantActiveAction,
  deleteVariantAction,
  reorderVariantsAction,
} from "@/app/admin/(dashboard)/products/variant-actions";
import type { ProductVariant } from "@/lib/types/product";

function VariantRow({
  productId,
  variant,
  isFirst,
  isLast,
  onMove,
}: {
  productId: string;
  variant: ProductVariant;
  isFirst: boolean;
  isLast: boolean;
  onMove: (direction: -1 | 1) => void;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleToggleActive() {
    startTransition(async () => {
      await toggleVariantActiveAction(variant.id, productId, !variant.is_active);
      router.refresh();
    });
  }

  function handleDelete() {
    if (!window.confirm(`確定要刪除選項「${variant.name}」嗎？`)) return;
    startTransition(async () => {
      await deleteVariantAction(variant.id, productId);
      router.refresh();
    });
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await updateVariantAction(variant.id, productId, {}, formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setError(null);
      setEditing(false);
      router.refresh();
    });
  }

  if (editing) {
    return (
      <form onSubmit={handleSave} className="flex flex-wrap items-end gap-2 border-b border-border py-3">
        <Input name="name" required defaultValue={variant.name} placeholder="名稱" className="w-28" />
        <Input name="sku" defaultValue={variant.sku ?? ""} placeholder="SKU" className="w-28" />
        <Input
          name="price"
          type="number"
          min={0}
          step="1"
          defaultValue={variant.price ?? ""}
          placeholder="價格（選填）"
          className="w-28"
        />
        <Input
          name="stock"
          type="number"
          min={0}
          step="1"
          defaultValue={variant.stock}
          placeholder="庫存"
          className="w-24"
        />
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? "儲存中..." : "儲存"}
        </Button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
        {error && <p className="w-full text-sm text-accent">{error}</p>}
      </form>
    );
  }

  return (
    <div className="flex items-center gap-3 border-b border-border py-2.5 last:border-0">
      <div className="flex flex-col">
        <button
          type="button"
          aria-label="上移"
          disabled={isFirst || isPending}
          onClick={() => onMove(-1)}
          className="text-muted-foreground hover:text-foreground disabled:opacity-30"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="下移"
          disabled={isLast || isPending}
          onClick={() => onMove(1)}
          className="text-muted-foreground hover:text-foreground disabled:opacity-30"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-foreground">{variant.name}</span>
          {variant.sku && <span className="text-xs text-muted-foreground">{variant.sku}</span>}
          {variant.price != null && (
            <span className="text-xs text-muted-foreground">NT${variant.price}</span>
          )}
          <span className="text-xs text-muted-foreground">庫存 {variant.stock}</span>
          <Badge variant={variant.is_active ? "in_stock" : "default"}>
            {variant.is_active ? "啟用中" : "已停用"}
          </Badge>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label="編輯選項"
        className="text-muted-foreground hover:text-foreground"
      >
        <Pencil className="h-4 w-4" />
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={handleToggleActive}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        {variant.is_active ? "停用" : "啟用"}
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        aria-label="刪除選項"
        className="text-muted-foreground hover:text-accent"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function VariantManager({
  productId,
  variants,
}: {
  productId: string;
  variants: ProductVariant[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const result = await createVariantAction(productId, {}, formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setError(null);
      form.reset();
      setShowForm(false);
      router.refresh();
    });
  }

  function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= variants.length) return;
    const next = [...variants];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    startTransition(async () => {
      await reorderVariantsAction(
        productId,
        next.map((v) => v.id),
      );
      router.refresh();
    });
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          例如顏色、尺寸等款式選項，留空表示這個商品沒有多種選項
        </p>
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1 text-sm text-accent hover:opacity-80"
          >
            <Plus className="h-4 w-4" />
            新增選項
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="mb-4 flex flex-wrap items-end gap-2 rounded-md border border-border p-3"
        >
          <Input name="name" required placeholder="名稱，例如：紅色 / M" className="w-32" />
          <Input name="sku" placeholder="SKU（選填）" className="w-28" />
          <Input name="price" type="number" min={0} step="1" placeholder="價格（選填）" className="w-28" />
          <Input name="stock" type="number" min={0} step="1" defaultValue={0} placeholder="庫存" className="w-24" />
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? "新增中..." : "新增"}
          </Button>
          <button
            type="button"
            onClick={() => setShowForm(false)}
            className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
          {error && <p className="w-full text-sm text-accent">{error}</p>}
        </form>
      )}

      {variants.length > 0 && (
        <div className="rounded-md border border-border px-3">
          {variants.map((variant, index) => (
            <VariantRow
              key={variant.id}
              productId={productId}
              variant={variant}
              isFirst={index === 0}
              isLast={index === variants.length - 1}
              onMove={(direction) => handleMove(index, direction)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
