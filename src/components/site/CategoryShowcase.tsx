import Link from "next/link";
import { CategoryIcon } from "@/components/site/CategoryIcon";
import type { Category } from "@/lib/types/product";

export function CategoryShowcase({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/categories/${category.slug}`}
          className="flex flex-col items-center gap-2.5 rounded-lg border border-border bg-surface px-2 py-5 text-center transition hover:shadow-md"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/10 text-accent">
            <CategoryIcon category={category} className="h-5 w-5" />
          </span>
          <span className="text-sm font-medium text-foreground">{category.name}</span>
        </Link>
      ))}
    </div>
  );
}
