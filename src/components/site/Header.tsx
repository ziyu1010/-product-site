import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { SearchBar } from "@/components/site/SearchBar";
import { CategoryDrawer } from "@/components/site/CategoryDrawer";
import { HeaderIcons } from "@/components/site/HeaderIcons";
import { getActiveCategories } from "@/lib/data/categories";
import { getSiteSettings } from "@/lib/data/settings";
import { siteConfig } from "@/lib/utils/site";

export async function Header() {
  const [categories, settings] = await Promise.all([getActiveCategories(), getSiteSettings()]);
  const siteName = settings.site_name || siteConfig.name;
  const logoUrl = settings.logo_url || null;

  return (
    <header className="sticky top-0 z-30 bg-brand/95 backdrop-blur">
      <Container className="flex h-14 items-center justify-between gap-4">
        <div className="flex items-center gap-1">
          <CategoryDrawer categories={categories} />
          <Link href="/" className="flex shrink-0 items-center gap-2">
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt={siteName}
                width={32}
                height={32}
                className="h-8 w-8 rounded-full object-contain"
              />
            ) : null}
            <span className="text-lg font-medium tracking-[0.08em] text-brand-foreground">
              {siteName}
            </span>
          </Link>
        </div>
        <SearchBar className="hidden max-w-sm flex-1 sm:block" />
        <HeaderIcons />
      </Container>
      <div className="px-4 pb-3 sm:hidden">
        <SearchBar />
      </div>
    </header>
  );
}
