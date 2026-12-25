# Architecture Report — Tauheed Textile

**Audit Date:** 2026-12-25  
**Repository Root:** `d:\Tauheed Textile`  
**Status:** `PASS` (Confirmed via source inspection; no code modified)

---

## 1. Confirmed Technology Stack

| Layer | Confirmed Technology | Evidence |
|---|---|---|
| Frontend Framework | Next.js `^14.2.35` (App Router), React `^18.2.0`, Tailwind CSS `3.4` | `package.json`, `src/app/layout.tsx` |
| Backend Runtime | Next.js Route Handlers (`src/app/api/**`) + Edge Middleware (`src/middleware.ts`) | `src/app/api/`, `src/middleware.ts` |
| Database & ORM | PostgreSQL (Neon pooler `ep-lucky-wave-aeftpyv1-pooler.c-2.us-east-2.aws.neon.tech`) via Prisma `5.22.0` (`^5.10.2` in `package.json`) | `prisma/schema.prisma`, build logs |
| Hosting & Cron | Vercel (`vercel.json` cron `/api/cron/auto-seo` at `0 3 * * *`) | `vercel.json` |
| Auth (Admin/Staff) | Custom HMAC-SHA256 signed cookie (`tauheed_admin_session`) + PIN + DB-backed security config | `src/lib/adminSession.ts`, `src/lib/requireAdmin.ts` |
| Media & CDN | Cloudinary (`cloudinary`), Sharp (`sharp`), DB/base64 fallback | `src/app/api/admin/upload/route.ts`, `src/lib/cdnService.ts` |
| Email & Messaging | Resend (`resend`), Nodemailer (`nodemailer`), WhatsApp deep-links / Meta Cloud API config | `src/lib/orderNotificationService.ts`, `src/lib/adminOrderEmailService.ts` |
| AI Services | Google GenAI (`@google/genai`) for copywriting/SEO/size advisor/stylist | `package.json`, `src/app/api/ai/*` |
| Monitoring & Analytics | Sentry (`@sentry/nextjs`), Vercel Speed Insights (`@vercel/speed-insights`), GA4, Microsoft Clarity, Tawk.to, OneSignal | `package.json`, `src/app/layout.tsx` |
| Validation & Testing | Zod `^4.5.4`, Vitest `1.6.1`, Playwright (`@playwright/test`) | `package.json`, `tests/`, `e2e/` |

---

## 2. Application Data-Flow Diagram

```text
[Customer Browser]
   │
   ├── SSR / ISR Pages (/, /shop, /product/[slug], /policies/[slug])
   │       └── Prisma Client ──► Neon PostgreSQL
   │
   ├── CartContext (localStorage) + /api/cart/abandoned ──► AbandonedCart table
   │
   └── /checkout
         ├── POST /api/coupons/verify ──► Coupon table
         ├── POST /api/orders/upload-receipt ──► base64 DataURL (prod) / public/uploads/receipts (dev)
         └── POST /api/orders ──► Zod validation ──► Prisma $transaction (Coupon + Order + OrderItem + BankTransferProof)
                                                 └──► orderNotificationService (Resend/SMTP Email + WhatsApp)

[Admin / Staff Browser]
   │
   ├── /admin/login ──► POST /api/admin/login ──► Rate limit + Credentials/PIN ──► HMAC Cookie (tauheed_admin_session)
   │
   └── /admin/* & /api/admin/*
         ├── src/middleware.ts (Cookie HMAC verify)
         ├── requireAdmin / requireRole / requireSuperAdmin / requireFulfillmentStaff
         └── Prisma Client + Cloudinary CDN + Vercel revalidatePath/revalidateTag
```

---

## 3. Critical Configuration & Dead/Redundant Files Inventory

| Item | Location | Observation |
|---|---|---|
| Legacy Hosting Configs | `wrangler.toml`, `render.yaml` | Coexist with `vercel.json`; verify if Cloudflare/Render are still used or can be archived. |
| Unused UI Component | `src/components/layout/CartFloat.tsx` | Self-referenced only (`git grep`); superseded by `FloatingActions.tsx`. |
| Orphaned SEO Admin APIs | `src/app/api/admin/seo/*` | Routes (`audit`, `optimize-all`, `settings`) still exist after `/admin/seo` UI tab removal. |
| Tracked Dev/Test Artifacts | `public/uploads/*.mp4`, `usama shop.zip`, `assets_usama/`, `scripts/*` | Large binaries/one-off scripts tracked in git repo, increasing clone/deploy size. |
| Environment Template | `.env.example` | References `NEXT_PUBLIC_BASE_URL="https://tauheedtextile.com"`, whereas `sitemap.ts`/`robots.ts` read `NEXT_PUBLIC_SITE_URL`. |
