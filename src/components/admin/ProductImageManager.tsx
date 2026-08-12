"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Star, Trash2, ArrowLeft, ArrowRight, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import {
  uploadProductImagesAction,
  setCoverImageAction,
  deleteProductImageAction,
  reorderProductImagesAction,
} from "@/app/admin/(dashboard)/products/image-actions";
import { compressImages } from "@/lib/utils/image";
import type { ProductImage } from "@/lib/types/product";

export function ProductImageManager({
  productId,
  images,
}: {
  productId: string;
  images: ProductImage[];
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleUpload(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    startTransition(async () => {
      const compressed = await compressImages(Array.from(fileList));
      const formData = new FormData();
      compressed.forEach((file) => formData.append("files", file));

      const result = await uploadProductImagesAction(productId, formData);
      if (result?.error) setError(result.error);
      else setError(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      router.refresh();
    });
  }

  function handleSetCover(imageId: string) {
    startTransition(async () => {
      await setCoverImageAction(productId, imageId);
      router.refresh();
    });
  }

  function handleDelete(imageId: string, storagePath: string) {
    startTransition(async () => {
      await deleteProductImageAction(productId, imageId, storagePath);
      router.refresh();
    });
  }

  function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    const next = [...images];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    startTransition(async () => {
      await reorderProductImagesAction(
        productId,
        next.map((img) => img.id),
      );
      router.refresh();
    });
  }

  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
        />
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-4 w-4" />
          {isPending ? "處理中..." : "上傳圖片"}
        </Button>
        <span className="text-xs text-muted-foreground">
          支援 JPEG / PNG / WebP / GIF，單檔最大 5MB（上傳前會自動壓縮為 WebP 以節省空間）
        </span>
      </div>

      {error && <p className="mb-3 text-sm text-accent">{error}</p>}

      {images.length === 0 ? (
        <p className="text-sm text-muted-foreground">尚未上傳圖片</p>
      ) : (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {images.map((image, index) => (
            <div
              key={image.id}
              className="relative overflow-hidden rounded-md border border-border"
            >
              <div className="relative aspect-square bg-surface-muted">
                <Image
                  src={image.url}
                  alt={image.alt_text || ""}
                  fill
                  sizes="150px"
                  className="object-contain"
                />
                {image.is_cover && (
                  <span className="absolute left-1 top-1 rounded bg-foreground px-1.5 py-0.5 text-[10px] font-medium text-background">
                    封面
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1 bg-surface p-1">
                <button
                  type="button"
                  aria-label="上一張"
                  disabled={index === 0 || isPending}
                  onClick={() => handleMove(index, -1)}
                  className="flex h-6 w-6 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="設為封面"
                  disabled={isPending}
                  onClick={() => handleSetCover(image.id)}
                  className={cn(
                    "flex h-6 w-6 items-center justify-center hover:text-foreground",
                    image.is_cover ? "text-warning" : "text-muted-foreground",
                  )}
                >
                  <Star className={cn("h-3.5 w-3.5", image.is_cover && "fill-warning")} />
                </button>
                <button
                  type="button"
                  aria-label="刪除圖片"
                  disabled={isPending}
                  onClick={() => handleDelete(image.id, image.storage_path)}
                  className="flex h-6 w-6 items-center justify-center text-muted-foreground hover:text-accent"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="下一張"
                  disabled={index === images.length - 1 || isPending}
                  onClick={() => handleMove(index, 1)}
                  className="flex h-6 w-6 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
