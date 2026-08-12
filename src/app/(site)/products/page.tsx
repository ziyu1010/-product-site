import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { ProductGrid } from "@/components/site/ProductGrid";
import { ProductFilters } from "@/components/site/ProductFilters";
import { Pagination } from "@/components/ui/Pagination";
import { getProducts } from "@/lib/data/products";
import { getActiveCategories } from "@/lib/data/categories";
import { getAllTags } from "@/lib/data/tags";

export const metadata: Metadata = {
  title: "全部商品",
};

const PAGE_SIZE = 12;

type SearchParams = Promise<{
  q?: string;
  category?: string;
  tag?: string;
  flag?: "new" | "hot" | "featured" | "sale";
  sort?: "newest" | "price_asc" | "price_desc";
  page?: string;
}>;

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const [{ products, count }, categories, tags] = await Promise.all([
    getProducts({
      q: params.q,
      categorySlug: params.category,
      tagSlug: params.tag,
      flag: params.flag,
      sort: params.sort,
      page,
      pageSize: PAGE_SIZE,
    }),
    getActiveCategories(),
    getAllTags(),
  ]);

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <Container className="py-6">
      <h1 className="mb-4 text-2xl font-medium tracking-wide text-foreground">
        {params.q ? `「${params.q}」的搜尋結果` : "全部商品"}
        <span className="ml-2 text-sm font-normal tracking-normal text-muted-foreground">
          共 {count} 項
        </span>
      </h1>
      <div className="mb-4">
        <ProductFilters categories={categories} tags={tags} />
      </div>
      <ProductGrid products={products} />
      <Pagination page={page} totalPages={totalPages} searchParams={params} />
    </Container>
  );
}
