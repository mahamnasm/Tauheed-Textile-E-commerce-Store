# Remediation Roadmap — Tauheed Textile

**Audit Date:** 2026-12-25  
**Fixing Policy:** **Awaiting user approval before modifying any source code or production configuration.**

---

## Phase A — Critical & High Security Fixes (Priority 1)
1. **[SEC-001 / DEP-001] Upgrade Vulnerable Production Dependencies:**
   - Update `next`, `sharp >= 0.35.5`, `zod >= 4.6.6`, `nodemailer`, and transitive packages; regenerate clean `package-lock.json` so Windows local builds and Vercel builds both succeed without SWC lockfile patch errors.
   - Verify with `npm audit --omit=dev`, `npx tsc --noEmit`, `npm test`, and `npm run build`.
2. **[SEC-002] Fail-Closed Cron Authentication (`/api/cron/auto-seo`):**
   - Reject all requests with `401` if `CRON_SECRET` is unset or `Authorization` header does not match.
3. **[SEC-003 / API-001] Harden File Uploads & Defense-in-Depth Auth:**
   - Add `requireAdmin(req)` inside `POST /api/admin/upload`.
   - Enforce magic-byte signature validation on both `/api/admin/upload` and `/api/orders/upload-receipt`.
4. **[SEC-005] Redact Secrets in Security Audit Logs:**
   - Never log raw attempted `ownerKey` strings in `src/app/api/admin/security/route.ts`.

## Phase B — High-Impact E-Commerce Business Logic Fixes (Priority 2)
5. **[BIZ-001 / FE-001] Unify Shipping Calculation Between Checkout & `/api/orders`:**
   - Extract shared weight-based + Rs. 200 subsidy shipping helper (`src/lib/shipping.ts`) and run it server-side using DB product weights so displayed total and `verifiedTotal` match 100%.
6. **[BIZ-002 / DB-001] Atomic Inventory Validation & Deduction:**
   - Check `Product.inStock` and `ProductVariant.stockQuantity` inside `POST /api/orders` `$transaction`, decrement atomically, and log `InventoryMovement`.
7. **[BIZ-003] Align Advance Payment Discount (`2%` vs `5%`):**
   - Confirm with owner whether to restore `5%` (`0.05`) on backend/checkout or update `"Flat 5% OFF"` copy in `CartDrawer.tsx` and `/policies/shipping` to `2%`.
8. **[API-002] Enforce `Coupon.expiresAt`:**
   - Validate expiration timestamp in both `POST /api/coupons/verify` and `POST /api/orders`.

## Phase C — Medium/Low Reliability, SEO & Cleanup (Priority 3)
9. **[SEC-004] Persistent Rate Limiting:**
   - Replace in-memory `Map` rate limiter with Upstash Redis or DB-backed counters for `/api/admin/login`, `/api/orders`, and `/api/orders/track`.
10. **[DB-002] Move Payment Receipts Out of PostgreSQL Blobs:**
    - Store receipts in private cloud storage instead of multi-MB base64 strings in `BankTransferProof.proofImage`.
11. **[SEO-001] Fix Canonical `.pk` Domain in `sitemap.ts`, `robots.ts`, `.env.example`:**
    - Standardize fallback to `https://tauheedtextile.pk`.
12. **[QA-001 & Hygiene] Add `lint` Script, Run Playwright E2E, & Clean Dead Files:**
    - Add `"lint": "next lint"` to `package.json`.
    - Remove orphaned `CartFloat.tsx`, unused `/api/admin/seo/*` routes (if confirmed unused), and tracked test binaries (`public/uploads/*.mp4`, `usama shop.zip`) after explicit approval.
