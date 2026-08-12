"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { ImageOff, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { PriceTag } from "@/components/ui/PriceTag";
import { ProductRowActions } from "@/components/admin/ProductRowActions";
import { bulkDeleteProductsAction } from "@/app/admin/(dashboard)/products/actions";
import type { ProductWithRelations } from "@/lib/types/product";

export function ProductsTable({ products }: { products: ProductWithRelations[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();
  const headerCheckboxRef = useRef<HTMLInputElement>(null);

  const allSelected = products.length > 0 && selected.size === products.length;
  const someSelected = selected.size > 0 && !allSelected;

  useEffect(() => {
    if (headerCheckboxRef.current) headerCheckboxRef.current.indeterminate = someSelected;
  }, [someSelected]);

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(products.map((p) => p.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleBulkDelete() {
    if (!window.confirm(`確定要刪除選取的 ${selected.size} 項商品嗎？此操作無法復原。`)) return;
    startTransition(async () => {
      await bulkDeleteProductsAction(Array.from(selected));
      setSelected(new Set());
      router.refresh();
    });
  }

  return (
    <div>
      {selected.size > 0 && (
        <div className="mb-3 flex items-center justify-between rounded-md border border-border bg-surface-muted px-3 py-2">
          <span className="text-sm text-foreground">已選取 {selected.size} 項</span>
          <button
            type="button"
            disabled={isPending}
            onClick={handleBulkDelete}
            className="flex items-center gap-1 text-sm text-accent hover:opacity-80 disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            {isPending ? "刪除中..." : "刪除選取項目"}
          </button>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-border bg-surface-muted text-left text-xs text-muted-foreground">
            <tr>
              <th className="w-10 px-3 py-2">
                <input
                  ref={headerCheckboxRef}
                  type="checkbox"
                  aria-label="全選"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="h-4 w-4 rounded border-border"
                />
              </th>
              <th className="px-3 py-2 font-medium">商品</th>
              <th className="px-3 py-2 font-medium">SKU</th>
              <th className="px-3 py-2 font-medium">分類</th>
              <th className="px-3 py-2 font-medium">價格</th>
              <th className="px-3 py-2 font-medium">庫存</th>
              <th className="px-3 py-2 font-medium">狀態</th>
              <th className="px-3 py-2 font-medium">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((product) => {
              const cover =
                product.product_images.find((img) => img.is_cover) ?? product.product_images[0];
              return (
                <tr key={product.id} className={selected.has(product.id) ? "bg-accent/5" : undefined}>
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      aria-label={`選取 ${product.name}`}
                      checked={selected.has(product.id)}
                      onChange={() => toggleOne(product.id)}
                      className="h-4 w-4 rounded border-border"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Link href={`/admin/products/${product.id}`} className="flex items-center gap-2">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-surface-muted">
                        {cover ? (
                          <Image src={cover.url} alt="" fill sizes="40px" className="object-contain" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                            <ImageOff className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <span className="font-medium text-foreground">{product.name}</span>
                    </Link>
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{product.sku ?? "-"}</td>
                  <td className="px-3 py-2 text-muted-foreground">
                    {product.category?.name ?? "未分類"}
                  </td>
                  <td className="px-3 py-2">
                    <PriceTag price={product.price} salePrice={product.sale_price} size="sm" />
                  </td>
                  <td className="px-3 py-2 text-foreground">{product.stock}</td>
                  <td className="px-3 py-2">
                    <Badge variant={product.is_active ? "in_stock" : "default"}>
                      {product.is_active ? "上架中" : "已下架"}
                    </Badge>
                  </td>
                  <td className="px-3 py-2">
                    <ProductRowActions productId={product.id} isActive={product.is_active} />
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-8 text-center text-muted-foreground">
                  尚無商品
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
