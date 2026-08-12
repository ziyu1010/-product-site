import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ProductsTable } from "@/components/admin/ProductsTable";
import { Pagination } from "@/components/ui/Pagination";
import { getAdminProducts } from "@/lib/data/admin/products";

const PAGE_SIZE = 20;

type SearchParams = Promise<{ q?: string; page?: string }>;

export default async function AdminProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const { products, count } = await getAdminProducts({ q: params.q, page, pageSize: PAGE_SIZE });
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-foreground">商品管理</h1>
        <Link href="/admin/products/new">
          <Button type="button">新增商品</Button>
        </Link>
      </div>

      <form className="mb-4">
        <input
          type="search"
          name="q"
          defaultValue={params.q}
          placeholder="搜尋商品名稱..."
          className="h-10 w-full max-w-sm rounded-md border border-border bg-surface px-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
        />
      </form>

      <ProductsTable key={`${params.q ?? ""}:${page}`} products={products} />

      <Pagination
        page={page}
        totalPages={totalPages}
        searchParams={params}
        basePath="/admin/products"
      />
    </div>
  );
}
