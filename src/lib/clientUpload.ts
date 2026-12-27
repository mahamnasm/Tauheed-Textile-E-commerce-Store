/**
 * Client-side media upload helper for Admin panels.
 * - Compresses oversized raster images (> 2.5 MB or > 2400px) in-browser so
 *   serverless request limits (4.5 MB on Vercel) are never exceeded.
 * - Uploads files individually so multi-photo selections don't overflow one request.
 * - Safely handles non-JSON error responses (e.g., 413 Payload Too Large).
 */

const MAX_CLIENT_IMAGE_BYTES = 2.5 * 1024 * 1024;
const MAX_CLIENT_DIMENSION = 2400;
const CANVAS_COMPRESSIBLE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

async function compressImageIfNeeded(file: File): Promise<File> {
  if (!CANVAS_COMPRESSIBLE_TYPES.has(file.type.toLowerCase())) {
    return file;
  }

  if (file.size <= MAX_CLIENT_IMAGE_BYTES) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    let { width, height } = bitmap;

    if (width > MAX_CLIENT_DIMENSION || height > MAX_CLIENT_DIMENSION) {
      const ratio = Math.min(MAX_CLIENT_DIMENSION / width, MAX_CLIENT_DIMENSION / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const outputType = file.type.toLowerCase() === "image/png" ? "image/png" : "image/webp";
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outputType, 0.85)
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "upload";
    const ext = outputType === "image/png" ? ".png" : ".webp";
    return new File([blob], `${baseName}${ext}`, { type: outputType });
  } catch {
    return file;
  }
}

async function parseUploadResponse(res: Response): Promise<{ url?: string; urls?: string[]; error?: string }> {
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return res.json();
  }

  const text = await res.text();
  if (res.status === 413) {
    return { error: "File is too large for server upload (max 4.5MB per request). Please choose a smaller image." };
  }
  return { error: text.slice(0, 160) || `Upload failed with status ${res.status}` };
}

export async function uploadAdminMediaFile(file: File): Promise<string> {
  const prepared = await compressImageIfNeeded(file);
  const formData = new FormData();
  formData.append("files", prepared);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });

  const json = await parseUploadResponse(res);
  if (!res.ok) {
    throw new Error(json.error || `Upload failed (${res.status})`);
  }

  const url = json.url || json.urls?.[0];
  if (!url) {
    throw new Error("Upload succeeded but server returned no URL.");
  }
  return url;
}

export async function uploadAdminMediaFiles(files: FileList | File[]): Promise<string[]> {
  const list = Array.from(files);
  const urls: string[] = [];
  for (const file of list) {
    const url = await uploadAdminMediaFile(file);
    urls.push(url);
  }
  return urls;
}
