export interface CompressedImageResult {
  file: File;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function loadHtmlImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not decode image"));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Compresses an image file or blob in the browser to a crisp WebP (max 1080px longest side).
 * Typically reduces 2–3 MB posters down to ~100–160 KB without noticeable quality loss.
 */
export async function compressImageToWebP(
  input: File | Blob,
  baseName = "image",
  maxDimension = 1080,
  quality = 0.82
): Promise<CompressedImageResult> {
  const originalBytes = input.size;
  const img = await loadHtmlImage(input);

  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context unavailable");
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, width, height);

  let blob = await canvasToBlob(canvas, "image/webp", quality);
  let ext = "webp";
  let mime = "image/webp";

  if (!blob || blob.type !== "image/webp") {
    blob = await canvasToBlob(canvas, "image/jpeg", quality);
    ext = "jpg";
    mime = "image/jpeg";
  }

  if (!blob) {
    throw new Error("Image compression failed");
  }

  const cleanBase = baseName.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "") || "product";
  const file = new File([blob], `${cleanBase}.${ext}`, { type: mime });

  return {
    file,
    originalBytes,
    compressedBytes: blob.size,
    width,
    height,
  };
}
