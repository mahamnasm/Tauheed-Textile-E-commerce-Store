# Frontend Functionality, Responsiveness & Accessibility Audit — Tauheed Textile

**Audit Date:** 2026-12-25  
**Target Standard:** WCAG 2.2 AA, Mobile/Tablet/Desktop Responsiveness

---

## 1. Component & Page Audit Summary

| Area | Status | Notes |
|---|---|---|
| Core Layout & Navigation (`src/app/layout.tsx`) | **PASS** | `Header`, `CartDrawer`, `FloatingActions`, `Footer`, `CookieConsent`, `CartProvider`. |
| Cart Drawer (`src/components/cart/CartDrawer.tsx`) | **PASS** | Quantity +/-, remove, free shipping progress bar (`Rs. 10,000`), WhatsApp/Checkout actions. |
| Checkout Page (`src/app/checkout/page.tsx`) | **FAIL (Calculation Mismatch)** | Displays weight-based shipping minus Rs. 200 subsidy (`Rs. 150` for 1kg), whereas `/api/orders` charges flat `Rs. 350` (`< 10,000`). |
| Order Tracking (`src/app/track-order/page.tsx`) | **PASS** | Calls `/api/orders/track` with `orderNumber` + `phone`, renders 4-step milestone UI & courier links. |
| Account & Returns (`src/app/account/page.tsx`) | **PASS** | Customer order lookup via localStorage/form, wishlist, return submission. |
| Policies (`/policies/[slug]`) | **FAIL (Policy Drift)** | `/policies/shipping` promises weight-based delivery tiers + `"Flat 5% OFF"` advance discount, conflicting with `/api/orders` (`Rs. 350` flat + `2%` discount). |
| Unused Component (`CartFloat.tsx`) | **INFO** | `src/components/layout/CartFloat.tsx` is orphaned/unreferenced (`FloatingActions.tsx` is used instead). |
| WCAG 2.2 AA & Live Browser Accessibility | **NOT TESTED** | Automated axe-core / Playwright visual audit on live pages not executed in this diagnostic phase. |

---

## 2. Detailed Frontend Findings

### [FE-001] Checkout Shipping & Discount Copy Mismatch vs Backend
- **Affected Files:** `src/app/checkout/page.tsx:90-124`, `src/components/cart/CartDrawer.tsx:66-70`, `src/app/policies/[slug]/page.tsx:76-81`
- **Severity:** `HIGH` | **Likelihood:** `HIGH` | **Status:** `FAIL`
- **Description:**
  1. `checkout/page.tsx` subtracts up to `Rs. 200` `deliveryDiscount` from weight-based shipping (`Rs. 150` for 1kg under Rs. 10,000), while `POST /api/orders` charges flat `Rs. 350`.
  2. `CartDrawer.tsx` and `/policies/shipping` advertise `"Flat 5% OFF"` on advance payment, while both `checkout/page.tsx:121` and `/api/orders:149` apply `0.02` (`2%`).
- **Recommended Solution:** Synchronize server shipping calculation with checkout (or vice versa) and align advance-discount policy/UI copy or business logic per owner decision.
- **Verification Procedure:** Compare `grandTotal` in `checkout/page.tsx` with `verifiedTotal` returned by `POST /api/orders` across weight tiers and payment methods; difference must be `0`.

### [FE-002] Duplicate/Unused Floating Component (`CartFloat.tsx`)
- **Affected File:** `src/components/layout/CartFloat.tsx`
- **Severity:** `LOW` | **Likelihood:** `LOW` | **Status:** `INFO`
- **Description:** `git grep` confirms `CartFloat.tsx` is not imported anywhere; `FloatingActions.tsx` handles floating WhatsApp/cart actions.
- **Recommended Solution:** Remove `CartFloat.tsx` after confirming zero dynamic imports.
