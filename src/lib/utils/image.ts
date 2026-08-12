const MAX_DIMENSION = 1600;
const OUTPUT_QUALITY = 0.82;

/**
 * Resizes to MAX_DIMENSION and re-encodes as WebP in the browser before
 * upload, so Supabase Storage's free 1GB tier lasts far more than the
 * ~100 products a folder of unedited phone photos would allow.
 */
export async function compressImage(file: File): Promise<File> {
  // GIFs may be animated — canvas resizing would flatten them to one frame.
  if (file.type === "image/gif") return file;
  if (typeof createImageBitmap === "undefined") return file;

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", OUTPUT_QUALITY),
    );
    if (!blob || blob.size >= file.size) return file;

    const newName = file.name.replace(/\.[^.]+$/, "") + ".webp";
    return new File([blob], newName, { type: "image/webp" });
  } catch {
    return file;
  }
}

export async function compressImages(files: File[]): Promise<File[]> {
  return Promise.all(files.map((file) => compressImage(file)));
}
