import { NewCategoryForm } from "@/components/admin/NewCategoryForm";
import { CategoryList } from "@/components/admin/CategoryList";
import { getAllCategoriesAdmin } from "@/lib/data/admin/categories";

export default async function AdminCategoriesPage() {
  const categories = await getAllCategoriesAdmin();

  return (
    <div className="max-w-2xl">
      <h1 className="mb-4 text-xl font-semibold text-foreground">分類管理</h1>
      <NewCategoryForm />
      <div className="rounded-lg border border-border px-4">
        <CategoryList categories={categories} />
      </div>
    </div>
  );
}
