"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { Category } from "@/lib/types/product";

const noopSubscribe = () => () => {};

/** True once hydrated on the client — needed before calling createPortal(document.body). */
function useIsMounted() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function CategoryDrawer({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const mounted = useIsMounted();

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="商品分類"
        onClick={() => setOpen(true)}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-brand-foreground hover:bg-brand-foreground/10"
      >
        <Menu className="h-5 w-5" />
      </button>

      {mounted &&
        createPortal(
          <>
            <div
              aria-hidden={!open}
              onClick={() => setOpen(false)}
              className={cn(
                "fixed inset-0 z-50 bg-black/40 transition-opacity",
                open ? "opacity-100" : "pointer-events-none opacity-0",
              )}
            />

            <div
              role="dialog"
              aria-modal="true"
              aria-label="商品分類選單"
              aria-hidden={!open}
              className={cn(
                "fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] overflow-y-auto bg-surface shadow-lg transition-transform duration-300",
                open ? "translate-x-0" : "-translate-x-full",
              )}
            >
              <div className="flex justify-end p-3">
                <button
                  type="button"
                  aria-label="關閉"
                  onClick={() => setOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-surface-muted"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="px-5 pb-6">
                <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground">
                  分類
                </p>
                <Link
                  href="/products"
                  onClick={() => setOpen(false)}
                  className="block py-2 text-sm text-foreground hover:text-accent"
                >
                  全部商品
                </Link>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/categories/${category.slug}`}
                    onClick={() => setOpen(false)}
                    className="block py-2 text-sm text-foreground hover:text-accent"
                  >
                    {category.name}
                  </Link>
                ))}
              </nav>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
