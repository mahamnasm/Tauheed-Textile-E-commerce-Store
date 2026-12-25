# Security Audit Report — Tauheed Textile

**Audit Date:** 2026-12-25  
**Baseline:** OWASP Top 10 & OWASP API Security Top 10  
**Scope:** Static source inspection, auth/RBAC review, secret scan, `npm audit --omit=dev`. Live exploitation against production was **NOT TESTED** (`NEEDS ACCESS` / out of scope without approval).

---

## 1. Security Control Matrix

| Control Area | Status | Notes |
|---|---|---|
| Admin Session Cookie (`adminSession.ts`) | **PASS** | HMAC-SHA256, `httpOnly: true`, `sameSite: "strict"`, `secure` in prod, `timingSafeCompare`. |
| Middleware Protection (`src/middleware.ts`) | **PASS** | Protects `/admin/*`, `/api/admin/*`, `/api/orders/csv`, `/api/products/csv`, `/api/ai/config|caption|copywriter`. |
| Git Secret Scan (`git log`, `git grep`) | **FAIL (corrected)** | `.env` never committed, but a Cloudinary API secret is hardcoded in `src/lib/cdnService.ts` and `tests/cdn-service.test.ts` in a public repo. The original scan only checked a few key formats and missed it. See `PENTEST_REPORT.md` PT-01. |
| Order Tracking IDOR Protection (`orders/track`) | **PASS** | Requires matching `orderNumber` + last 10 digits of `guestPhone`; sanitized via `toPublicOrder()`. |
| Dependency Vulnerabilities (`npm audit --omit=dev`) | **FAIL** | 9 vulnerabilities (1 Critical, 4 High, 4 Moderate). |
| Cron Auth (`api/cron/auto-seo`) | **FAIL** | Auth skipped if `CRON_SECRET` env var is absent. |
| File Upload Validation (`upload-receipt`, `admin/upload`) | **FAIL** | Relies on spoofable `file.type`/extension without magic-byte verification; `admin/upload` lacks `requireAdmin()` inside handler. |
| Distributed Rate Limiting (`rateLimit.ts`) | **FAIL** | In-memory `Map` resets on serverless cold starts / multi-instance scaling. |
| Security Headers (`next.config.js`) | **RISK ACCEPTED / INFO** | Includes HSTS, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`; CSP allows `'unsafe-inline' 'unsafe-eval'` for Next.js/analytics compatibility. |

---

## 2. Detailed Security Findings

### [SEC-001] Critical & High Vulnerabilities in Production Dependencies
- **Affected File:** `package.json`, `package-lock.json`
- **Severity:** `CRITICAL` | **Likelihood:** `MEDIUM` | **Status:** `FAIL`
- **Evidence:** `npm audit --omit=dev --json` reported **9 vulnerabilities** (1 Critical, 4 High, 4 Moderate):
  - `next` (Critical, direct): `GHSA-h25m-26qc-wcjf` (High, RSC deserialization DoS), `GHSA-ggv3-7p47-pfv8` (Moderate, HTTP request smuggling in rewrites), `GHSA-9g9p-9gw9-jx7f` (Moderate, Image Optimizer `remotePatterns` DoS), `GHSA-3x4c-7xq6-9pq8` (Moderate, unbounded disk cache growth).
  - `sharp` (High, direct, `<0.35.5`): `GHSA-wq5f-xc86-pv6w` (librsvg use-after-free).
  - `zod` (High, direct, `<4.6.6`): `GHSA-mrhx-c7xc-m3w5` (memory exhaustion on oversized constrained collections).
  - `ws` (High, transitive, `<8.23.0`), `source-map-js` (High, transitive, `<1.2.2`), plus Moderate (`glob`, `minimatch`, `nodemailer`, `semver`).
- **Business Impact:** Potential DoS, memory exhaustion, or request smuggling on Next.js server/image optimizer.
- **Recommended Solution:** Upgrade `next` to patched release (15.x or latest patched 14.x/15.x LTS after compatibility check), `sharp >= 0.35.5`, `zod >= 4.6.6`, and `nodemailer` to patched version.
- **Dependencies:** Regression test Next.js App Router, Prisma, and image uploads after upgrade.
- **Verification Procedure:** Run `npm audit --omit=dev` and verify 0 Critical/High advisories, followed by `npm run build` and `npm test`.

### [SEC-002] Unauthenticated Cron Endpoint When `CRON_SECRET` Is Unset
- **Affected Endpoint:** `GET /api/cron/auto-seo` (`src/app/api/cron/auto-seo/route.ts:15-21`)
- **Severity:** `HIGH` | **Likelihood:** `MEDIUM` | **Status:** `FAIL`
- **Description:** Authentication only runs `if (cronSecret)` is truthy. If `CRON_SECRET` is missing in Vercel environment variables, the endpoint executes publicly.
- **Reproduction Steps:** Omit `CRON_SECRET` in env and send `GET /api/cron/auto-seo`.
- **Evidence:** `if (cronSecret) { const authHeader = req.headers.get("authorization"); ... }`
- **Business Impact:** Unauthenticated attackers can repeatedly trigger full-table `Product` scans, `ANALYZE` queries, and cache revalidations (DoS / DB load).
- **Recommended Solution:** Fail closed (`if (!cronSecret || authHeader !== "Bearer " + cronSecret) return 401`).
- **Verification Procedure:** Call `/api/cron/auto-seo` without `Authorization` header with and without `CRON_SECRET` set; confirm HTTP `401`.

### [SEC-003] Upload Routes Lack Magic-Byte Verification & Handler-Level Admin Guard
- **Affected Endpoints:** `POST /api/orders/upload-receipt` (`src/app/api/orders/upload-receipt/route.ts:44-66`), `POST /api/admin/upload` (`src/app/api/admin/upload/route.ts:27-88`)
- **Severity:** `HIGH` | **Likelihood:** `MEDIUM` | **Status:** `FAIL`
- **Description:** Both routes validate `file.type` (HTTP header controlled by client) and file extension, but do not inspect file magic bytes. Additionally, `/api/admin/upload` relies only on `src/middleware.ts` without calling `requireAdmin(req)` inside the route handler.
- **Business Impact:** Malicious payloads disguised as `.jpg`/`.pdf` could be stored as base64 data URLs or forwarded to CDN; missing handler-level auth violates defense-in-depth.
- **Recommended Solution:** Add `requireAdmin(req)` to `POST /api/admin/upload`, verify magic bytes (`FFD8FF`, `89504E47`, `52494646`, `25504446`, `ftyp`), and enforce strict size/rate limits.
- **Verification Procedure:** Upload a `.txt` renamed to `.jpg` and verify HTTP `400`; call `/api/admin/upload` without cookie bypassing middleware in unit test and verify `401`.

### [SEC-004] In-Memory Rate Limiter Not Shared Across Serverless Instances
- **Affected File:** `src/lib/rateLimit.ts:8`, `src/lib/adminSecurityStore.ts:31`
- **Severity:** `MEDIUM` | **Likelihood:** `HIGH` | **Status:** `FAIL`
- **Description:** `memoryRateLimitStore` and `rateLimitStore` are process-local `Map` objects. On Vercel serverless functions, concurrent invocations or cold starts reset counters.
- **Business Impact:** Attackers can brute-force `/api/admin/login`, `/api/coupons/verify`, or `/api/orders/track` across ephemeral lambda instances.
- **Recommended Solution:** Back rate limiting with Redis (e.g., Upstash Redis) or PostgreSQL atomic counters for `/api/admin/login`, `/api/orders`, and `/api/orders/track`.
- **Verification Procedure:** Simulate parallel requests across two workers and confirm shared `429` enforcement.

### [SEC-005] Failed Owner Key Logged in Audit Trail
- **Affected File:** `src/app/api/admin/security/route.ts:75-80`
- **Severity:** `MEDIUM` | **Likelihood:** `LOW` | **Status:** `FAIL`
- **Evidence:** `details: \`Unauthorized attempt to unlock Owner Code Shield with key: "${ownerKey}".\``
- **Business Impact:** If an admin mistypes the real `OWNER_MASTER_KEY` by 1 character, the near-secret is persisted in audit logs and visible in the security dashboard.
- **Recommended Solution:** Redact `ownerKey` in audit log details (log only length or masked prefix).
- **Verification Procedure:** Trigger failed unlock and confirm audit log contains no raw key string.

### [SEC-006] Staff RBAC Granularity & `admin/orders/status` Scope
- **Affected Files:** `src/app/api/admin/orders/status/route.ts:15`, `src/app/api/admin/staff/route.ts:6`
- **Severity:** `LOW` | **Likelihood:** `LOW` | **Status:** `INFO`
- **Description:** `orders/status` checks `requireAdmin` rather than `requireFulfillmentStaff`, and `GET /api/admin/staff` exposes staff emails/phones to any authenticated admin tier.
- **Recommended Solution:** Align route guards with intended tier permissions (`requireFulfillmentStaff`, `requireSuperAdmin`).
