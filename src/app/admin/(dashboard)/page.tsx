import Link from "next/link";
import { StatCard } from "@/components/admin/StatCard";
import { getAdminStats } from "@/lib/data/admin/stats";

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold text-foreground">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard label="商品總數" value={stats.totalProducts} />
        <StatCard label="上架中" value={stats.activeProducts} />
        <StatCard label="分類數" value={stats.totalCategories} />
        <StatCard label="低庫存" value={stats.lowStockCount} tone="warning" />
        <StatCard label="已售完" value={stats.outOfStockCount} tone="accent" />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/admin/products/new"
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground hover:opacity-90"
        >
          新增商品
        </Link>
        <Link
          href="/admin/categories"
          className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-muted"
        >
          管理分類
        </Link>
        <Link
          href="/admin/banners"
          className="rounded-md border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-muted"
        >
          管理 Banner
        </Link>
      </div>
    </div>
  );
}
