"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, Select } from "@/components/ui/Input";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { saveProductAction } from "@/app/admin/(dashboard)/products/actions";
import { slugify } from "@/lib/utils/format";
import type { Category } from "@/lib/types/product";
import type { ProductWithRelations } from "@/lib/types/product";
import type { ProductSpec } from "@/lib/types/database";

export function ProductForm({
  product,
  categories,
}: {
  product: ProductWithRelations | null;
  categories: Category[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [specs, setSpecs] = useState<ProductSpec[]>(product?.specs ?? []);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await saveProductAction(product?.id ?? null, {}, formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setError(null);
      if (!product) {
        router.push(`/admin/products/${result.id}`);
      } else {
        setSavedAt(Date.now());
        router.refresh();
      }
    });
  }

  function handleNameChange(value: string) {
    if (!slugTouched) setSlug(slugify(value));
  }

  function updateSpec(index: number, key: keyof ProductSpec, value: string) {
    setSpecs((prev) => prev.map((s, i) => (i === index ? { ...s, [key]: value } : s)));
  }

  function removeSpec(index: number) {
    setSpecs((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error && (
        <p className="rounded-md bg-accent/10 px-3 py-2 text-sm text-accent">{error}</p>
      )}
      {savedAt && <p className="rounded-md bg-success/10 px-3 py-2 text-sm text-success">已儲存</p>}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-foreground">商品名稱 *</label>
          <Input
            name="name"
            required
            defaultValue={product?.name}
            onChange={(e) => handleNameChange(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">Slug *</label>
          <Input
            name="slug"
            required
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">SKU</label>
          <Input name="sku" defaultValue={product?.sku ?? ""} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">分類</label>
          <Select name="category_id" defaultValue={product?.category_id ?? ""}>
            <option value="">未分類</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">商品標籤</label>
          <Input
            name="tags"
            placeholder="以逗號分隔，例如：廚房用品, 熱銷"
            defaultValue={product?.tags.map((t) => t.name).join(", ") ?? ""}
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">售價 *</label>
          <Input name="price" type="number" min={0} step="1" required defaultValue={product?.price} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">優惠價</label>
          <Input
            name="sale_price"
            type="number"
            min={0}
            step="1"
            defaultValue={product?.sale_price ?? ""}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">成本</label>
          <Input name="cost" type="number" min={0} step="1" defaultValue={product?.cost ?? ""} />
        </div>
        <div />
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">庫存 *</label>
          <Input name="stock" type="number" min={0} step="1" required defaultValue={product?.stock ?? 0} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">安全庫存</label>
          <Input
            name="safety_stock"
            type="number"
            min={0}
            step="1"
            defaultValue={product?.safety_stock ?? 0}
          />
        </div>
      </section>

      <section className="flex flex-wrap gap-4">
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={product?.is_active ?? true}
            className="h-4 w-4 rounded border-border"
          />
          上架
        </label>
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            name="is_new"
            defaultChecked={product?.is_new ?? false}
            className="h-4 w-4 rounded border-border"
          />
          新品
        </label>
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            name="is_hot"
            defaultChecked={product?.is_hot ?? false}
            className="h-4 w-4 rounded border-border"
          />
          熱門商品
        </label>
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            name="is_featured"
            defaultChecked={product?.is_featured ?? false}
            className="h-4 w-4 rounded border-border"
          />
          首頁推薦
        </label>
      </section>

      <section>
        <label className="mb-1 block text-sm font-medium text-foreground">商品簡介</label>
        <Textarea name="short_description" rows={2} defaultValue={product?.short_description ?? ""} />
      </section>

      <section>
        <label className="mb-1 block text-sm font-medium text-foreground">完整介紹</label>
        <RichTextEditor name="description" defaultValue={product?.description ?? ""} />
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <label className="block text-sm font-medium text-foreground">商品規格</label>
          <button
            type="button"
            onClick={() => setSpecs((prev) => [...prev, { label: "", value: "" }])}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <Plus className="h-4 w-4" />
            新增規格
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {specs.map((spec, index) => (
            <div key={index} className="flex gap-2">
              <Input
                placeholder="項目，例如：材質"
                value={spec.label}
                onChange={(e) => updateSpec(index, "label", e.target.value)}
                className="w-1/3"
              />
              <Input
                placeholder="內容，例如：304 不鏽鋼"
                value={spec.value}
                onChange={(e) => updateSpec(index, "value", e.target.value)}
                className="flex-1"
              />
              <button
                type="button"
                aria-label="移除規格"
                onClick={() => removeSpec(index)}
                className="text-muted-foreground hover:text-accent"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
        <input type="hidden" name="specs_json" value={JSON.stringify(specs)} readOnly />
      </section>

      <section>
        <label className="mb-1 block text-sm font-medium text-foreground">注意事項</label>
        <Textarea name="notes" rows={3} defaultValue={product?.notes ?? ""} />
      </section>

      <div>
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? "儲存中..." : "儲存商品"}
        </Button>
      </div>
    </form>
  );
}
