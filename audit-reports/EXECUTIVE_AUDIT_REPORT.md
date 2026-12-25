# Executive Audit Report — Tauheed Textile (`https://tauheedtextile.pk/`)

**Audit Date:** 2026-12-25  
**Scope:** Phases 1–14 (Discovery, Security, Database, E-Commerce Business Logic, Admin/Staff RBAC, Frontend, Responsiveness/Accessibility, Performance/SEO, Privacy, Dependencies, Deployment, Test Automation)  
**Policy:** *Diagnose First. Fix Second.* Zero application code or production settings were modified during this audit.

---

## 1. Overall Production-Readiness Verdict

| Domain | Status | Summary |
|---|---|---|
| TypeScript & Unit/Integration Test Suite | **PASS** | `npx tsc --noEmit` exited `0`; `npm test` (Vitest) passed **10/10 files (50/50 tests)**. |
| Authentication & Admin Session Signing | **PASS (with hardening items)** | HMAC-SHA256 `httpOnly` / `sameSite: strict` cookies, timing-safe comparison, middleware guard, 3-strike lockout. |
| Server-Side Pricing & Order Total Verification | **FAIL (Drift + Mismatch)** | Server recalculates prices, **but** shipping logic (`350` flat `<10,000`) diverges from checkout (`150` subsidized weight-based), and advance discount is `2%` while UI/policy text advertises `5%`. |
| Inventory & Concurrency Control | **FAIL** | `POST /api/orders` never validates `inStock` or variant `stockQuantity` and never decrements stock on order creation. |
| Coupon Expiry & Integrity | **FAIL** | `coupon.expiresAt` is stored in schema but ignored in both `/api/coupons/verify` and `/api/orders`. |
| Dependency Security (`npm audit --omit=dev`) | **FAIL** | **9 production vulnerabilities** reported: **1 Critical** (`next`), **4 High** (`sharp`, `source-map-js`, `ws`, `zod`), **4 Moderate** (`glob`, `minimatch`, `nodemailer`, `semver`). |
| Unauthenticated Cron Endpoint Risk | **FAIL (Config-dependent)** | `/api/cron/auto-seo` skips auth completely if `CRON_SECRET` env var is unset. |
| End-to-End Browser / Live Prod Penetration | **NOT TESTED / NEEDS ACCESS** | E2E Playwright specs and live production Lighthouse/headers were not executed against live `https://tauheedtextile.pk/`. |

---

## 2. Top Findings by Severity

### CRITICAL
- **SEC-001 (`package.json` / `next@^14.2.35`):** `npm audit --omit=dev` flags `next` as **Critical** (multiple advisories including RSC HTTP request deserialization DoS `GHSA-h25m-26qc-wcjf`, rewrite HTTP request smuggling `GHSA-ggv3-7p47-pfv8`, Image Optimizer `remotePatterns` DoS `GHSA-9g9p-9gw9-jx7f`, unbounded disk cache growth `GHSA-3x4c-7xq6-9pq8`).

### HIGH
- **BIZ-001 (`src/app/api/orders/route.ts` vs `src/app/checkout/page.tsx`):** **Shipping Fee Mismatch.** Checkout calculates weight-based shipping minus Rs. 200 subsidy (`Rs. 150` for 1kg under Rs. 10,000), while `POST /api/orders` charges flat `Rs. 350` for all orders `< Rs. 10,000`, causing a Rs. 200+ discrepancy between displayed total and stored `verifiedTotal`.
- **BIZ-002 (`src/app/api/orders/route.ts`):** **Missing Stock Validation & Decrement.** Orders succeed even when `inStock === false` or `ProductVariant.stockQuantity === 0`, and stock is never decremented inside the `$transaction`.
- **BIZ-003 (`src/app/api/orders/route.ts` & `src/app/checkout/page.tsx`):** **Advance Payment Discount Drift (`2%` vs `5%`).** Backend and checkout apply `0.02` (2%) advance payment discount while UI banners and `/policies/shipping` state `"Flat 5% OFF"`. *(Documented per prior user customization; must be aligned or formally accepted).*
- **SEC-002 (`src/app/api/cron/auto-seo/route.ts`):** **Conditional Auth Bypass.** If `CRON_SECRET` is unset, any anonymous user can trigger full DB product scans, `ANALYZE`, and path revalidation.
- **SEC-003 (`src/app/api/orders/upload-receipt/route.ts` & `src/app/api/admin/upload/route.ts`):** **Missing Magic-Byte File Validation & Defense-in-Depth Auth.** File uploads rely on client-spoofable `file.type` and extension; `/api/admin/upload` relies solely on `middleware.ts` without calling `requireAdmin(req)` inside the route handler.
- **DEP-001 (`package.json`):** **4 High-severity production dependencies** (`sharp`, `zod`, `ws`, `source-map-js`).

### MEDIUM
- **BIZ-004 (`src/app/api/coupons/verify/route.ts` & `src/app/api/orders/route.ts`):** `Coupon.expiresAt` is never checked during verification or checkout.
- **SEC-004 (`src/lib/rateLimit.ts`):** In-memory `Map` rate limiter resets across Vercel serverless instances/cold starts (ineffective against distributed brute force).
- **SEC-005 (`src/app/api/admin/security/route.ts`):** Audit log records attempted `ownerKey` in plaintext inside `details` on failed unlock.
- **SEO-001 (`src/app/sitemap.ts`, `src/app/robots.ts`, `.env.example`):** Fallback domain `https://tauheedtextile.com` and env var mismatch (`NEXT_PUBLIC_SITE_URL` vs `NEXT_PUBLIC_BASE_URL`) instead of live `https://tauheedtextile.pk`.
- **QA-001 (`package.json`):** Missing `lint` script (`npm run lint` fails with `Missing script: "lint"`).

---

## 3. Deliverable Reports Index

1. [`EXECUTIVE_AUDIT_REPORT.md`](./EXECUTIVE_AUDIT_REPORT.md)
2. [`SECURITY_AUDIT.md`](./SECURITY_AUDIT.md)
3. [`ARCHITECTURE_REPORT.md`](./ARCHITECTURE_REPORT.md)
4. [`DATABASE_AUDIT.md`](./DATABASE_AUDIT.md)
5. [`API_AUDIT.md`](./API_AUDIT.md)
6. [`FRONTEND_FUNCTIONALITY_AUDIT.md`](./FRONTEND_FUNCTIONALITY_AUDIT.md)
7. [`ECOMMERCE_WORKFLOW_AUDIT.md`](./ECOMMERCE_WORKFLOW_AUDIT.md)
8. [`PERFORMANCE_SEO_AUDIT.md`](./PERFORMANCE_SEO_AUDIT.md)
9. [`TEST_RESULTS.md`](./TEST_RESULTS.md)
10. [`REMEDIATION_ROADMAP.md`](./REMEDIATION_ROADMAP.md)
