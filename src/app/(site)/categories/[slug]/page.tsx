import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { ProductGrid } from "@/components/site/ProductGrid";
import { Pagination } from "@/components/ui/Pagination";
import { getProducts } from "@/lib/data/products";
import { getCategoryBySlug } from "@/lib/data/categories";
import { CategoryIcon } from "@/components/site/CategoryIcon";

const PAGE_SIZE = 12;

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ sort?: "newest" | "price_asc" | "price_desc"; page?: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return {};
  return {
    title: category.name,
    description: category.description ?? undefined,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const search = await searchParams;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const page = Math.max(1, Number(search.page) || 1);
  const { products, count } = await getProducts({
    categorySlug: slug,
    sort: search.sort,
    page,
    pageSize: PAGE_SIZE,
  });
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <Container className="py-6">
      <div className="mb-1 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
          <CategoryIcon category={category} className="h-5 w-5" />
        </span>
        <h1 className="text-2xl font-medium tracking-wide text-foreground">{category.name}</h1>
      </div>
      {category.description && (
        <p className="mb-4 text-sm text-muted-foreground">{category.description}</p>
      )}
      <p className="mb-4 text-sm text-muted-foreground">共 {count} 項商品</p>
      <ProductGrid products={products} />
      <Pagination page={page} totalPages={totalPages} searchParams={search} />
    </Container>
  );
}
