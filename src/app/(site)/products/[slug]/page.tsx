import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { ProductGallery } from "@/components/site/ProductGallery";
import { ProductPurchasePanel } from "@/components/site/ProductPurchasePanel";
import { ProductDetailTabs } from "@/components/site/ProductDetailTabs";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/products";
import { getSiteSettings } from "@/lib/data/settings";
import { siteConfig } from "@/lib/utils/site";
import { stripHtml } from "@/lib/utils/format";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()]);
  if (!product) return {};

  const siteName = settings.site_name || siteConfig.name;
  const cover =
    product.product_images.find((img) => img.is_cover) ?? product.product_images[0];
  const description =
    product.short_description ??
    (product.description ? stripHtml(product.description).slice(0, 120) : null) ??
    siteConfig.description;

  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      url: `${siteConfig.url}/products/${product.slug}`,
      siteName,
      images: cover ? [{ url: cover.url }] : undefined,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: cover ? [cover.url] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const relatedProducts = await getRelatedProducts(product);
  const productUrl = `${siteConfig.url}/products/${product.slug}`;

  return (
    <Container className="py-6">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="min-w-0">
          <ProductGallery images={product.product_images} productName={product.name} />
        </div>

        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {product.is_new && <Badge variant="new">新品</Badge>}
            {product.is_hot && <Badge variant="hot">熱賣</Badge>}
            {product.sale_price != null && <Badge variant="sale">優惠</Badge>}
            {product.tags.map((tag) => (
              <Badge key={tag.id}>{tag.name}</Badge>
            ))}
          </div>

          {product.category && (
            <p className="mb-1 text-sm text-muted-foreground">{product.category.name}</p>
          )}
          <h1 className="text-2xl font-medium tracking-wide text-foreground sm:text-3xl">
            {product.name}
          </h1>
          {product.sku && (
            <p className="mt-1 text-xs text-muted-foreground">商品編號：{product.sku}</p>
          )}

          {product.short_description && (
            <p className="mt-4 text-sm leading-relaxed text-foreground">
              {product.short_description}
            </p>
          )}

          <ProductPurchasePanel product={product} productUrl={productUrl} />
        </div>
      </div>

      <ProductDetailTabs
        description={product.description}
        specs={product.specs}
        notes={product.notes}
        relatedProducts={relatedProducts}
      />
    </Container>
  );
}
