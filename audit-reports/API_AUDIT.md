# API Audit Report — Tauheed Textile

**Audit Date:** 2026-12-25  
**Scope:** All Next.js Route Handlers under `src/app/api/**` and `src/middleware.ts`

---

## 1. Endpoint Authorization & Validation Inventory

| Endpoint | Auth Guard | Input Validation | Status |
|---|---|---|---|
| `POST /api/admin/login` | Public (Rate-limited + PIN + Lockout) | `adminLoginSchema` (Zod) | **PASS** |
| `POST /api/admin/logout` | Public | N/A | **PASS** |
| `GET/POST/PUT/PATCH/DELETE /api/admin/products` | Middleware + `requireAdmin` | Custom parsing (allows `basePrice >= 0` optional) | **PASS** |
| `GET/POST/PUT/PATCH/DELETE /api/admin/collections` | Middleware + `requireAdmin` | Checked | **PASS** |
| `GET/POST/DELETE /api/admin/reels` | Middleware + `requireAdmin` | Checked | **PASS** |
| `GET/POST /api/admin/layout` | Middleware + `requireAdmin` | Checked | **PASS** |
| `GET/POST /api/admin/health` | Middleware + `requireAdmin` | N/A | **PASS** |
| `GET /api/admin/orders/list` | Middleware + `requireAdmin` | Query param clamping (`limit <= 100`) | **PASS** |
| `PATCH /api/admin/orders/status` | Middleware + `requireAdmin` | `updateOrderStatusSchema` (Zod) | **PASS** |
| `GET/PATCH /api/admin/staff` | Middleware + `requireAdmin` / `requireSuperAdmin` | Basic field check | **PASS** |
| `GET/POST /api/admin/security` | Middleware + `verifyAuth` | Action switch | **FAIL** (logs raw attempted `ownerKey`) |
| `POST /api/admin/upload` | Middleware ONLY (no `requireAdmin` in route) | Ext + client MIME only | **FAIL** |
| `GET /api/orders/csv`, `GET /api/products/csv` | Middleware + `requireAdmin` | N/A | **PASS** |
| `POST /api/orders` | Public (IP rate-limited) | `createOrderSchema` (Zod) | **FAIL** (shipping mismatch, no stock check, ignores `expiresAt`) |
| `GET/POST /api/orders/track` | Public (IP rate-limited) | `trackOrderSchema` + phone match + `toPublicOrder` | **PASS** |
| `POST /api/orders/upload-receipt` | Public (IP rate-limited) | Size + client MIME/ext only | **FAIL** (no magic-byte check) |
| `POST /api/coupons/verify` | Public (IP rate-limited) | `verifyCouponSchema` (Zod) | **FAIL** (ignores `expiresAt`) |
| `GET/POST /api/reviews` | Public / Admin-optional | `createReviewSchema` (Zod) | **INFO** (allows 400KB `imageUrl` string) |
| `POST /api/cart/abandoned` | Public (IP rate-limited); `GET` uses `requireAdmin` | Array & byte-length cap (`50_000`) | **PASS** |
| `GET /api/cron/auto-seo` | Conditional `CRON_SECRET` | N/A | **FAIL** (open if `CRON_SECRET` unset) |

---

## 2. Detailed API Findings

### [API-001] `POST /api/admin/upload` Lacks Handler-Level `requireAdmin` Check
- **Affected File:** `src/app/api/admin/upload/route.ts:27`
- **Severity:** `HIGH` | **Likelihood:** `LOW` | **Status:** `FAIL`
- **Description:** Unlike all other `/api/admin/*` routes, `POST /api/admin/upload` does not call `requireAdmin(req)` inside the handler, relying solely on `src/middleware.ts`.
- **Recommended Solution:** Add `const auth = await requireAdmin(req); if (!auth.ok) return auth.response;` at the top of `POST`.
- **Verification Procedure:** Invoke the handler directly in a unit test without a session cookie and assert `401`.

### [API-002] `POST /api/coupons/verify` and `POST /api/orders` Ignore `Coupon.expiresAt`
- **Affected Files:** `src/app/api/coupons/verify/route.ts:35-65`, `src/app/api/orders/route.ts:127-146`
- **Severity:** `MEDIUM` | **Likelihood:** `HIGH` | **Status:** `FAIL`
- **Description:** Both endpoints check `isActive`, `usageLimit`, `usedCount`, and `minOrderValue`, but never parse or compare `coupon.expiresAt` against `new Date()`.
- **Reproduction Steps:** Create an active coupon with `expiresAt` in the past and submit it to `/api/coupons/verify`; it returns `{ success: true }`.
- **Business Impact:** Expired promotional codes continue granting discounts indefinitely.
- **Recommended Solution:** Validate `if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now())` in both endpoints and reject with `400`.
- **Verification Procedure:** Add unit test in `tests/order-business-logic.test.ts` verifying expired coupons are rejected.

### [API-003] Validation Schema Drift in `src/lib/validation.ts` (`createProductSchema`)
- **Affected File:** `src/lib/validation.ts:66`
- **Severity:** `LOW` | **Likelihood:** `LOW` | **Status:** `INFO`
- **Description:** `createProductSchema` requires `basePrice: z.union([z.number().positive(), z.string().min(1)])`, whereas `POST /api/admin/products` intentionally supports optional/`0` `basePrice` ("Price on Request").
- **Recommended Solution:** Update `createProductSchema` if reused, or remove unused schema fields to keep validation contracts aligned.
