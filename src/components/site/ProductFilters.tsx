"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/Input";
import type { Category, Tag } from "@/lib/types/product";

const sortOptions = [
  { value: "newest", label: "最新上架" },
  { value: "price_asc", label: "價格由低到高" },
  { value: "price_desc", label: "價格由高到低" },
];

export function ProductFilters({
  categories,
  tags,
}: {
  categories: Category[];
  tags: Tag[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/products${params.toString() ? `?${params.toString()}` : ""}`);
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      <Select
        aria-label="分類篩選"
        value={searchParams.get("category") ?? ""}
        onChange={(e) => updateParam("category", e.target.value)}
      >
        <option value="">全部分類</option>
        {categories.map((category) => (
          <option key={category.id} value={category.slug}>
            {category.name}
          </option>
        ))}
      </Select>
      <Select
        aria-label="標籤篩選"
        value={searchParams.get("tag") ?? ""}
        onChange={(e) => updateParam("tag", e.target.value)}
      >
        <option value="">全部標籤</option>
        {tags.map((tag) => (
          <option key={tag.id} value={tag.slug}>
            {tag.name}
          </option>
        ))}
      </Select>
      <Select
        aria-label="排序"
        value={searchParams.get("sort") ?? "newest"}
        onChange={(e) => updateParam("sort", e.target.value)}
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </div>
  );
}
