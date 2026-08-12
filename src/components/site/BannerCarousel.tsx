"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import type { Banner } from "@/lib/types/product";

export function BannerCarousel({ banners }: { banners: Banner[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (banners.length === 0) return null;

  // A single banner has nothing to "peek" toward, so give it the full width
  // instead of the narrower carousel-preview width (which otherwise looks
  // off-center, stuck to the left with empty space on the right).
  const bannerFrameClass =
    banners.length === 1
      ? "relative aspect-[16/7] w-full shrink-0 overflow-hidden rounded-lg bg-surface-muted"
      : "relative aspect-[16/7] w-[85vw] shrink-0 snap-center overflow-hidden rounded-lg bg-surface-muted sm:w-[70vw] lg:w-full";

  function scrollByOne(direction: -1 | 1) {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth, behavior: "smooth" });
  }

  return (
    <Container className="py-4">
      <div className="relative">
        <div
          ref={scrollRef}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {banners.map((banner) => {
            const imageContent = (
              <>
                <Image
                  src={banner.image_url}
                  alt={banner.title ?? ""}
                  fill
                  sizes="(max-width: 1024px) 85vw, 1152px"
                  className="object-cover"
                  priority
                />
                {(banner.title || banner.subtitle) && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-5 text-white">
                    {banner.title && (
                      <p className="text-lg font-medium tracking-wide sm:text-xl">
                        {banner.title}
                      </p>
                    )}
                    {banner.subtitle && <p className="text-sm opacity-90">{banner.subtitle}</p>}
                  </div>
                )}
              </>
            );

            return banner.link_url ? (
              <Link key={banner.id} href={banner.link_url} className={bannerFrameClass}>
                {imageContent}
              </Link>
            ) : (
              <div key={banner.id} className={bannerFrameClass}>
                {imageContent}
              </div>
            );
          })}
        </div>

        {banners.length > 1 && (
          <>
            <button
              type="button"
              aria-label="上一張"
              onClick={() => scrollByOne(-1)}
              className="absolute left-2 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 p-2 shadow-md hover:bg-surface sm:flex"
            >
              <ChevronLeft className="h-5 w-5 text-foreground" />
            </button>
            <button
              type="button"
              aria-label="下一張"
              onClick={() => scrollByOne(1)}
              className="absolute right-2 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 p-2 shadow-md hover:bg-surface sm:flex"
            >
              <ChevronRight className="h-5 w-5 text-foreground" />
            </button>
          </>
        )}
      </div>
    </Container>
  );
}
