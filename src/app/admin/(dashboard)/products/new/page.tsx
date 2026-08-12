import { ProductForm } from "@/components/admin/ProductForm";
import { getAllCategoriesAdmin } from "@/lib/data/admin/categories";

export default async function NewProductPage() {
  const categories = await getAllCategoriesAdmin();

  return (
    <div className="max-w-3xl">
      <h1 className="mb-4 text-xl font-semibold text-foreground">新增商品</h1>
      <ProductForm product={null} categories={categories} />
    </div>
  );
}
