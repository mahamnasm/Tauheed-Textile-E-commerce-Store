import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { getClientIp, checkRateLimit, rateLimitResponse } from "@/lib/rateLimit";
import { optimizeImageBuffer } from "@/lib/imageProcessor";
import { uploadMediaToCdn } from "@/lib/cdnService";
import { requireAdmin } from "@/lib/requireAdmin";
import { hasValidMagicBytes } from "@/lib/fileMagic";

const ALLOWED_ADMIN_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".heic",
  ".heif",
  ".mp4",
]);

const ALLOWED_ADMIN_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
  "video/mp4",
]);

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/heic": ".heic",
  "image/heif": ".heif",
  "video/mp4": ".mp4",
};

const EXT_TO_MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".heic": "image/heic",
  ".heif": "image/heif",
  ".mp4": "video/mp4",
};

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const ip = getClientIp(req);

  // Rate Limiting
  const rate = checkRateLimit(`admin_upload_${ip}`, 50, 15 * 60 * 1000);
  if (!rate.success) {
    return rateLimitResponse(rate.resetTime, "Upload rate limit exceeded. Please wait a moment.");
  }

  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (files.length === 0) {
      const singleFile = formData.get("file") as File | null;
      if (singleFile) files.push(singleFile);
    }

    if (files.length === 0) {
      return NextResponse.json({ error: "No files provided for upload" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    const savedUrls: string[] = [];

    for (const file of files) {
      if (!file || typeof file.arrayBuffer !== "function") continue;

      // Max file size: 50MB for video, 15MB for images
      if (file.size > 50 * 1024 * 1024) {
        return NextResponse.json(
          { error: `File ${file.name || ""} exceeds maximum allowable size (50MB).` },
          { status: 400 }
        );
      }

      const mimeKey = (file.type || "").toLowerCase();
      if (mimeKey && !ALLOWED_ADMIN_MIME_TYPES.has(mimeKey)) {
        return NextResponse.json(
          { error: `File MIME type '${file.type}' is invalid.` },
          { status: 400 }
        );
      }

      let rawExt = path.extname(file.name || "").toLowerCase();
      if (!rawExt && mimeKey && MIME_TO_EXT[mimeKey]) {
        rawExt = MIME_TO_EXT[mimeKey];
      }
      if (!ALLOWED_ADMIN_EXTENSIONS.has(rawExt)) {
        return NextResponse.json(
          { error: `File extension '${rawExt}' is not permitted. Only JPG, PNG, WEBP, AVIF, HEIC, and MP4 files are allowed.` },
          { status: 400 }
        );
      }

      const bytes = await file.arrayBuffer();
      let finalBuffer: Buffer<ArrayBufferLike> = Buffer.from(bytes);
      let finalExt = rawExt;

      if (!hasValidMagicBytes(Buffer.from(bytes), rawExt)) {
        return NextResponse.json(
          { error: `File '${file.name || rawExt}' failed content signature verification.` },
          { status: 400 }
        );
      }

      // Automatically optimize image uploads through Sharp pipeline
      if (rawExt !== ".mp4") {
        try {
          const optimized = await optimizeImageBuffer(finalBuffer, {
            maxWidth: 1920,
            maxHeight: 1920,
            quality: 85,
            format: rawExt === ".png" ? "png" : "webp",
          });
          finalBuffer = optimized.data;
          finalExt = rawExt === ".png" ? ".png" : ".webp";
        } catch (imgErr) {
          console.warn("Sharp optimization skipped, using original buffer:", imgErr);
        }
      }

      const uniqueId = crypto.randomUUID();
      const filename = `media_${Date.now()}_${uniqueId}${finalExt}`;
      const mime = EXT_TO_MIME[finalExt] || "image/jpeg";

      // In development, also save local copy for quick offline preview
      if (process.env.NODE_ENV !== "production") {
        try {
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }
          const filePath = path.join(uploadDir, filename);
          fs.writeFileSync(filePath, finalBuffer);
        } catch {
          // Ignore dev filesystem write errors
        }
      }

      // Upload strictly to Cloudinary CDN
      const cdnResult = await uploadMediaToCdn(finalBuffer, {
        filename,
        mimeType: mime,
        folder: "tauheed-textile/products",
        requireCloudinary: true,
      });

      savedUrls.push(cdnResult.url);
    }

    return NextResponse.json({
      success: true,
      urls: savedUrls,
      url: savedUrls[0],
      provider: "CLOUDINARY",
    });
  } catch (error: any) {
    console.error("Admin file upload error:", error);
    const message =
      typeof error?.message === "string" && error.message.startsWith("Cloudinary")
        ? error.message
        : "File upload failed. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
