import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";
import { prisma } from "@/lib/prisma";

export interface CdnConfig {
  provider: "CLOUDINARY" | "IMGBB" | "AUTO";
  cloudinaryCloudName: string;
  cloudinaryApiKey: string;
  cloudinaryApiSecret: string;
  cloudinaryUploadPreset: string;
  imgbbApiKey: string;
}

export const DEFAULT_CDN_CONFIG: CdnConfig = {
  provider: "CLOUDINARY",
  cloudinaryCloudName: "",
  cloudinaryApiKey: "",
  cloudinaryApiSecret: "",
  cloudinaryUploadPreset: "",
  imgbbApiKey: "",
};

function getEnvCloudinaryConfig(): CdnConfig {
  let envCloudName = process.env.CLOUDINARY_CLOUD_NAME || "";
  let envApiKey = process.env.CLOUDINARY_API_KEY || "";
  let envApiSecret = process.env.CLOUDINARY_API_SECRET || "";

  if (process.env.CLOUDINARY_URL) {
    try {
      const url = new URL(process.env.CLOUDINARY_URL);
      envCloudName = url.host;
      envApiKey = url.username;
      envApiSecret = url.password;
    } catch {
      // Ignore URL parse error
    }
  }

  return {
    provider: (process.env.CDN_PROVIDER as CdnConfig["provider"]) || "AUTO",
    cloudinaryCloudName: envCloudName,
    cloudinaryApiKey: envApiKey,
    cloudinaryApiSecret: envApiSecret,
    cloudinaryUploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET || "",
    imgbbApiKey: process.env.IMGBB_API_KEY || "",
  };
}

/**
 * Retrieve current CDN Configuration (DB settings prioritized, falling back to process.env)
 */
export async function getCdnConfig(): Promise<CdnConfig> {
  let dbConfig: Partial<CdnConfig> = {};
  try {
    const record = await Promise.race([
      prisma.setting.findUnique({
        where: { key: "admin_cdn_config" },
      }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
    ]);
    if (record?.value) {
      dbConfig = JSON.parse(record.value);
    }
  } catch (err) {
    console.warn("Could not load admin_cdn_config from DB:", err);
  }

  const envConfig = getEnvCloudinaryConfig();

  return {
    provider: dbConfig.provider || envConfig.provider || "AUTO",
    cloudinaryCloudName: dbConfig.cloudinaryCloudName || envConfig.cloudinaryCloudName,
    cloudinaryApiKey: dbConfig.cloudinaryApiKey || envConfig.cloudinaryApiKey,
    cloudinaryApiSecret: dbConfig.cloudinaryApiSecret || envConfig.cloudinaryApiSecret,
    cloudinaryUploadPreset: dbConfig.cloudinaryUploadPreset || envConfig.cloudinaryUploadPreset,
    imgbbApiKey: dbConfig.imgbbApiKey || envConfig.imgbbApiKey,
  };
}

/**
 * Save CDN configuration to Database
 */
export async function saveCdnConfig(config: Partial<CdnConfig>): Promise<CdnConfig> {
  const current = await getCdnConfig();
  const updated: CdnConfig = { ...current, ...config };

  await prisma.setting.upsert({
    where: { key: "admin_cdn_config" },
    update: { value: JSON.stringify(updated) },
    create: {
      key: "admin_cdn_config",
      value: JSON.stringify(updated),
      description: "Tauheed Textile Permanent Media CDN Configuration",
    },
  });

  return updated;
}

/**
 * Upload a binary image or video buffer to Cloudinary CDN via REST API
 */
async function uploadToCloudinary(
  buffer: Buffer,
  config: CdnConfig,
  options: { filename: string; mimeType: string; folder?: string }
): Promise<string> {
  const cloudName = config.cloudinaryCloudName.trim();
  const apiKey = config.cloudinaryApiKey.trim();
  const apiSecret = config.cloudinaryApiSecret.trim();
  if (!cloudName || (!apiSecret && !config.cloudinaryUploadPreset)) {
    throw new Error("Cloudinary credentials are not configured.");
  }
  const isVideo = options.mimeType.startsWith("video/") || options.filename.endsWith(".mp4");
  const folder = options.folder || "tauheed-textile/products";

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return new Promise<string>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: isVideo ? "video" : "image",
        transformation: isVideo ? undefined : [{ quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else if (result?.secure_url) {
          resolve(result.secure_url);
        } else {
          reject(new Error("Cloudinary response missing secure_url"));
        }
      }
    );
    uploadStream.end(buffer);
  });
}

/**
 * Upload an image buffer to ImgBB Free CDN via REST API
 */
async function uploadToImgBB(
  buffer: Buffer,
  apiKey: string,
  options: { filename: string }
): Promise<string> {
  const endpoint = `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey.trim())}`;
  const formData = new FormData();
  formData.append("image", buffer.toString("base64"));
  formData.append("name", options.filename.replace(/\.[^/.]+$/, ""));

  const res = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`ImgBB upload failed (${res.status}): ${errorText}`);
  }

  const data = await res.json();
  if (data?.data?.url) {
    return data.data.url as string;
  }
  throw new Error("ImgBB response missing image URL");
}

/**
 * Main Upload Function: Uploads media buffer to the active permanent CDN.
 * Prioritizes: Cloudinary -> ImgBB -> Permanent Database Base64 URI fallback.
 */
export async function uploadMediaToCdn(
  buffer: Buffer,
  options: {
    filename: string;
    mimeType: string;
    folder?: string;
    requireCloudinary?: boolean;
  }
): Promise<{
  url: string;
  provider: "CLOUDINARY" | "IMGBB" | "DATABASE_PERSISTENT";
  size: number;
}> {
  const config = await getCdnConfig();
  const envConfig = getEnvCloudinaryConfig();
  let lastCloudinaryError: string | null = null;

  // 1. Try Cloudinary if configured
  if (config.cloudinaryCloudName && (config.cloudinaryApiSecret || config.cloudinaryUploadPreset)) {
    try {
      const cdnUrl = await uploadToCloudinary(buffer, config, options);
      console.log(`[CDN] File uploaded successfully to Cloudinary: ${cdnUrl}`);
      return {
        url: cdnUrl,
        provider: "CLOUDINARY",
        size: buffer.length,
      };
    } catch (err: any) {
      lastCloudinaryError = err?.message || String(err);
      console.error("[CDN] Cloudinary upload failed:", lastCloudinaryError);

      // If DB credentials were stale, retry using environment variables if they differ
      const envHasCreds = Boolean(
        envConfig.cloudinaryCloudName && (envConfig.cloudinaryApiSecret || envConfig.cloudinaryUploadPreset)
      );
      const envDiffers =
        envConfig.cloudinaryCloudName !== config.cloudinaryCloudName ||
        envConfig.cloudinaryApiKey !== config.cloudinaryApiKey ||
        envConfig.cloudinaryApiSecret !== config.cloudinaryApiSecret;

      if (envHasCreds && envDiffers) {
        try {
          const cdnUrl = await uploadToCloudinary(buffer, envConfig, options);
          console.log(`[CDN] File uploaded to Cloudinary using env credentials: ${cdnUrl}`);
          return {
            url: cdnUrl,
            provider: "CLOUDINARY",
            size: buffer.length,
          };
        } catch (envErr: any) {
          lastCloudinaryError = envErr?.message || String(envErr);
          console.error("[CDN] Cloudinary env fallback also failed:", lastCloudinaryError);
        }
      }
    }
  }

  if (options.requireCloudinary) {
    throw new Error(
      lastCloudinaryError
        ? `Cloudinary upload failed: ${lastCloudinaryError}`
        : "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  // 2. Try ImgBB if configured
  if (config.imgbbApiKey && !options.mimeType.startsWith("video/")) {
    try {
      const imgbbUrl = await uploadToImgBB(buffer, config.imgbbApiKey, options);
      console.log(`[CDN] File uploaded successfully to ImgBB: ${imgbbUrl}`);
      return {
        url: imgbbUrl,
        provider: "IMGBB",
        size: buffer.length,
      };
    } catch (err: any) {
      console.error("[CDN] ImgBB upload failed, falling back to database persistence:", err?.message || err);
    }
  }

  // 3. Resilient Database Persistence Fallback (Data URI)
  // Ensures products and payment proofs NEVER 404 or disappear across serverless restarts
  const fallbackDataUrl = `data:${options.mimeType};base64,${buffer.toString("base64")}`;
  console.log(`[CDN] No external CDN configured. Using permanent PostgreSQL-safe Data URI for ${options.filename}`);

  return {
    url: fallbackDataUrl,
    provider: "DATABASE_PERSISTENT",
    size: buffer.length,
  };
}
