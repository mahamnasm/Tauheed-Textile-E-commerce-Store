import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockUploadStream } = vi.hoisted(() => ({
  mockUploadStream: vi.fn(),
}));

vi.mock("cloudinary", () => ({
  v2: {
    config: vi.fn(),
    uploader: {
      upload_stream: mockUploadStream,
    },
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    setting: {
      findUnique: vi.fn().mockResolvedValue({
        value: JSON.stringify({
          provider: "CLOUDINARY",
          cloudinaryCloudName: "test-cloud",
          cloudinaryApiKey: "test-api-key",
          cloudinaryApiSecret: "test-api-secret",
        }),
      }),
      upsert: vi.fn().mockResolvedValue({}),
    },
  },
}));

import { uploadMediaToCdn, DEFAULT_CDN_CONFIG, getCdnConfig } from "../src/lib/cdnService";

describe("Permanent Media Cloudinary CDN Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUploadStream.mockImplementation((_opts: unknown, cb: (err: unknown, result?: { secure_url: string }) => void) => {
      return {
        end: () => {
          cb(null, {
            secure_url: "https://res.cloudinary.com/test-cloud/image/upload/v1/tauheed-textile/test/sample.png",
          });
        },
      };
    });
  });

  it("should not ship hardcoded Cloudinary credentials in defaults", () => {
    expect(DEFAULT_CDN_CONFIG.provider).toBe("CLOUDINARY");
    expect(DEFAULT_CDN_CONFIG.cloudinaryCloudName).toBe("");
    expect(DEFAULT_CDN_CONFIG.cloudinaryApiKey).toBe("");
    expect(DEFAULT_CDN_CONFIG.cloudinaryApiSecret).toBe("");
  });

  it("should retrieve active Cloudinary configuration from store", async () => {
    const config = await getCdnConfig();
    expect(config.cloudinaryCloudName).toBe("test-cloud");
    expect(config.cloudinaryApiKey).toBe("test-api-key");
  });

  it("should upload media buffer via mocked Cloudinary CDN and return secure HTTPS URL", async () => {
    const testPngBase64 =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    const testBuffer = Buffer.from(testPngBase64, "base64");

    const result = await uploadMediaToCdn(testBuffer, {
      filename: "test-cdn-pixel.png",
      mimeType: "image/png",
      folder: "tauheed-textile/test",
    });

    expect(mockUploadStream).toHaveBeenCalledTimes(1);
    expect(result.provider).toBe("CLOUDINARY");
    expect(result.url).toContain("res.cloudinary.com/test-cloud");
    expect(result.url).toMatch(/^https:\/\//);
  });
});
