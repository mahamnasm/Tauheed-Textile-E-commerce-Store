import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { hasValidMagicBytes } from "@/lib/fileMagic";
import { GET as getCronAutoSeo } from "@/app/api/cron/auto-seo/route";
import { POST as postAdminUpload } from "@/app/api/admin/upload/route";

describe("Phase A Security Hardening", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("validates genuine magic bytes and rejects spoofed files", () => {
    const validJpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const validPdf = Buffer.from("%PDF-1.7\n1 0 obj", "ascii");
    const spoofedTextAsJpg = Buffer.from("<html><script>alert(1)</script></html>", "utf8");

    expect(hasValidMagicBytes(validJpg, ".jpg")).toBe(true);
    expect(hasValidMagicBytes(validPng, ".png")).toBe(true);
    expect(hasValidMagicBytes(validPdf, ".pdf")).toBe(true);
    expect(hasValidMagicBytes(spoofedTextAsJpg, ".jpg")).toBe(false);
    expect(hasValidMagicBytes(spoofedTextAsJpg, ".pdf")).toBe(false);
  });

  it("rejects /api/cron/auto-seo with 401 when CRON_SECRET is missing or wrong", async () => {
    const prevSecret = process.env.CRON_SECRET;
    delete process.env.CRON_SECRET;

    const req = new NextRequest("http://localhost:3000/api/cron/auto-seo");
    const res = await getCronAutoSeo(req);
    expect(res.status).toBe(401);

    process.env.CRON_SECRET = "test-cron-secret";
    const badReq = new NextRequest("http://localhost:3000/api/cron/auto-seo", {
      headers: { authorization: "Bearer wrong-secret" },
    });
    const badRes = await getCronAutoSeo(badReq);
    expect(badRes.status).toBe(401);

    if (prevSecret !== undefined) {
      process.env.CRON_SECRET = prevSecret;
    } else {
      delete process.env.CRON_SECRET;
    }
  });

  it("rejects unauthenticated direct calls to POST /api/admin/upload with 401", async () => {
    const req = new NextRequest("http://localhost:3000/api/admin/upload", {
      method: "POST",
    });
    const res = await postAdminUpload(req);
    expect(res.status).toBe(401);
  });
});
