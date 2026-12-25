# Performance, SEO & Privacy Audit — Tauheed Textile

**Audit Date:** 2026-12-25  
**Scope:** Core Web Vitals architecture, caching/ISR, DB query shape, SEO metadata/sitemaps, Privacy & Cookie compliance

---

## 1. Performance & SEO Matrix

| Area | Status | Evidence |
|---|---|---|
| ISR & Query Optimization (`page.tsx`, `shop/page.tsx`, `product/[slug]/page.tsx`) | **PASS** | `revalidate = 60` / `120`, `unstable_cache` for categories, lean `select` projections, `Promise.all` parallel queries. |
| Image Optimization (`next.config.js`) | **PASS** | `unoptimized: false`, `formats: ['image/avif', 'image/webp']`, `compress: true`. |
| DB Health Optimizer (`performanceOptimizer.ts`) | **PASS** | PostgreSQL `ANALYZE` queries (`SELECT 1`, `ANALYZE "Product"`, `"Order"`, `"Category"`). |
| Canonical Domain in `sitemap.ts`, `robots.ts`, `.env.example` | **FAIL** | Hardcoded fallback `https://tauheedtextile.com` and mismatched env var names (`NEXT_PUBLIC_SITE_URL` vs `NEXT_PUBLIC_BASE_URL`). |
| Repo Size / Static Asset Hygiene | **INFO** | Tracked `public/uploads/*.mp4` test videos, `usama shop.zip`, `assets_usama/`, and ad-hoc scripts in `scripts/`. |
| Cookie Consent & Privacy (`CookieConsent.tsx`) | **INFO** | Banner saves `"accepted"` / `"declined"` to `localStorage`, **but** `layout.tsx` loads GA4/Clarity/Tawk.to/OneSignal unconditionally regardless of `"declined"`. |
| Live Lighthouse / Core Web Vitals | **NOT TESTED** | Requires live browser run against deployed `https://tauheedtextile.pk/`. |

---

## 2. Detailed Performance, SEO & Privacy Findings

### [SEO-001] Wrong Fallback Domain & Env Var Mismatch in Sitemap / Robots
- **Affected Files:** `src/app/sitemap.ts:5`, `src/app/robots.ts:4`, `.env.example:19`
- **Severity:** `MEDIUM` | **Likelihood:** `HIGH` | **Status:** `FAIL`
- **Description:** `sitemap.ts` and `robots.ts` read `process.env.NEXT_PUBLIC_SITE_URL || "https://tauheedtextile.com"`, whereas `.env.example` defines `NEXT_PUBLIC_BASE_URL` and the live site is `https://tauheedtextile.pk`.
- **Business Impact:** Search engines crawling `/sitemap.xml` or `/robots.txt` may receive `.com` URLs instead of `.pk` if `NEXT_PUBLIC_SITE_URL` is unset in Vercel.
- **Recommended Solution:** Standardize on `NEXT_PUBLIC_SITE_URL` / `NEXT_PUBLIC_BASE_URL` fallback `https://tauheedtextile.pk`.
- **Verification Procedure:** Fetch `/robots.txt` and `/sitemap.xml` after deploy and confirm all URLs use `https://tauheedtextile.pk`.

### [PRIV-001] Analytics Scripts Load Even When Cookie Consent Is Declined
- **Affected Files:** `src/components/common/CookieConsent.tsx:31-35`, `src/app/layout.tsx`
- **Severity:** `LOW` | **Likelihood:** `HIGH` | **Status:** `INFO`
- **Description:** Clicking `"Essential Only"` sets `localStorage.tauheed_cookie_consent = "declined"`, but third-party scripts (GA4, Clarity, Tawk.to, OneSignal) are rendered server-side in `layout.tsx` without gating on consent.
- **Recommended Solution:** Gate non-essential analytics initialization on user consent state if strict cookie compliance is desired.
