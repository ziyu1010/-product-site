import { BannerCarousel } from "@/components/site/BannerCarousel";
import { CategoryShowcase } from "@/components/site/CategoryShowcase";
import { Section } from "@/components/site/Section";
import { ProductGrid } from "@/components/site/ProductGrid";
import { getActiveBanners } from "@/lib/data/banners";
import { getActiveCategories } from "@/lib/data/categories";
import { getProductSection } from "@/lib/data/products";
import { getSiteSettings } from "@/lib/data/settings";
import { siteConfig } from "@/lib/utils/site";

export default async function HomePage() {
  const [banners, categories, newProducts, hotProducts, saleProducts, settings] =
    await Promise.all([
      getActiveBanners(),
      getActiveCategories(),
      getProductSection("new", 8),
      getProductSection("hot", 8),
      getProductSection("sale", 8),
      getSiteSettings(),
    ]);

  const tagline = settings.site_description || siteConfig.description;

  return (
    <div>
      <BannerCarousel banners={banners} />

      {tagline && (
        <div className="px-4 py-10 text-center sm:px-6">
          <p className="mx-auto max-w-lg text-base leading-relaxed text-muted-foreground">
            {tagline}
          </p>
        </div>
      )}

      <Section title="商品分類">
        <CategoryShowcase categories={categories} />
      </Section>
      <Section title="最新商品" href="/products?flag=new">
        <ProductGrid products={newProducts} />
      </Section>
      <Section title="熱門商品" href="/products?flag=hot" tone="muted">
        <ProductGrid products={hotProducts} />
      </Section>
      <Section title="優惠商品" href="/products?flag=sale">
        <ProductGrid products={saleProducts} />
      </Section>
    </div>
  );
}
