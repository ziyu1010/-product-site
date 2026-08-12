"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, ArrowDown, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import {
  updateCategoryAction,
  toggleCategoryActiveAction,
  deleteCategoryAction,
} from "@/app/admin/(dashboard)/categories/actions";
import type { Category } from "@/lib/types/product";

export function CategoryRow({
  category,
  isFirst,
  isLast,
  onMove,
}: {
  category: Category;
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
      await toggleCategoryActiveAction(category.id, !category.is_active);
      router.refresh();
    });
  }

  function handleDelete() {
    if (!window.confirm(`確定要刪除分類「${category.name}」嗎？`)) return;
    startTransition(async () => {
      await deleteCategoryAction(category.id);
      router.refresh();
    });
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await updateCategoryAction(category.id, {}, formData);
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
        <Input name="name" required defaultValue={category.name} className="w-40" />
        <Input name="slug" required defaultValue={category.slug} className="w-40" />
        <Input name="description" defaultValue={category.description ?? ""} className="w-56" />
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
    <div className="flex items-center gap-3 border-b border-border py-3 last:border-0">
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
        <div className="flex items-center gap-2">
          <span className="font-medium text-foreground">{category.name}</span>
          <span className="text-xs text-muted-foreground">/{category.slug}</span>
          <Badge variant={category.is_active ? "in_stock" : "default"}>
            {category.is_active ? "啟用中" : "已停用"}
          </Badge>
        </div>
        {category.description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{category.description}</p>
        )}
      </div>

      <button
        type="button"
        onClick={() => setEditing(true)}
        className="text-muted-foreground hover:text-foreground"
        aria-label="編輯分類"
      >
        <Pencil className="h-4 w-4" />
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={handleToggleActive}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        {category.is_active ? "停用" : "啟用"}
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={handleDelete}
        aria-label="刪除分類"
        className="text-muted-foreground hover:text-accent"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
