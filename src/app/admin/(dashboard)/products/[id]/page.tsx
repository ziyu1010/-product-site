import { notFound } from "next/navigation";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductImageManager } from "@/components/admin/ProductImageManager";
import { VariantManager } from "@/components/admin/VariantManager";
import { getAdminProductById } from "@/lib/data/admin/products";
import { getAllCategoriesAdmin } from "@/lib/data/admin/categories";

type Params = Promise<{ id: string }>;

export default async function EditProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getAllCategoriesAdmin(),
  ]);

  if (!product) notFound();

  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-foreground">編輯商品</h1>
        {product.is_active && (
          <Link
            href={`/products/${product.slug}`}
            target="_blank"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            查看前台頁面
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-semibold text-foreground">商品圖片</h2>
        <ProductImageManager productId={product.id} images={product.product_images} />
      </section>

      <section className="mb-8">
        <h2 className="mb-2 text-base font-semibold text-foreground">顏色／大小等選項</h2>
        <VariantManager productId={product.id} variants={product.product_variants} />
      </section>

      <ProductForm product={product} categories={categories} />
    </div>
  );
}
