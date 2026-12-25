# E-Commerce Business Logic & Workflow Audit — Tauheed Textile

**Audit Date:** 2026-12-25  
**Scope:** Products, Cart, Checkout, Payments (COD / Bank / JazzCash / EasyPaisa), Orders, Returns

---

## 1. Business Rule Verification Matrix

| Rule / Workflow | Expected Baseline | Observed Implementation | Status |
|---|---|---|---|
| Server-side product price lookup | Never trust client prices | `POST /api/orders` fetches `salePrice`/`basePrice` from DB `Product` table | **PASS** |
| COD handling fee | 4% on COD subtotal | `paymentMethod === "COD" ? Math.round(calculatedSubtotal * 0.04) : 0` | **PASS** |
| Advance payment COD fee waiver | 0% COD fee on advance | `codHandlingFee = 0` for `BANK_TRANSFER`, `JAZZCASH`, `EASYPAISA` | **PASS** |
| Advance payment discount | 5% (Superprompt) / 2% (prior user override) | `0.02` (2%) on server & checkout, while UI/policies state `5%` | **FAIL (Drift)** |
| Free shipping threshold | Free >= Rs. 10,000 | Server: `calculatedSubtotal >= 10000 ? 0 : 350`; Checkout: weight-based minus Rs. 200 subsidy | **FAIL (Mismatch)** |
| Stock validation & decrement | Block out-of-stock & decrement on order | No `inStock` or `stockQuantity` check/decrement in `POST /api/orders` | **FAIL** |
| Coupon expiration check | Reject expired coupons | `coupon.expiresAt` ignored in `/api/coupons/verify` and `/api/orders` | **FAIL** |
| Duplicate order / order number collision | Unique `TT-YYYY-XXXXXX` | `randomInt` + `P2002` 5-attempt retry inside `$transaction` | **PASS** |
| Advance payment receipt requirement | Receipt required for advance methods | Checked in `POST /api/orders:53-62`; creates `BankTransferProof` | **PASS** |
| Order confirmation notifications | Automated email + WhatsApp link | `triggerOrderConfirmationNotifications` wrapped in non-fatal `try/catch` | **PASS** |

---

## 2. Detailed Business Logic Findings

### [BIZ-001] Server vs Frontend Shipping Fee Discrepancy
- **Affected Files:** `src/app/api/orders/route.ts:121-122`, `src/app/checkout/page.tsx:90-118`
- **Severity:** `HIGH` | **Likelihood:** `HIGH` | **Status:** `FAIL`
- **Description:** Customers ordering under Rs. 10,000 see Rs. 150 shipping in checkout (due to `deliveryDiscount = Math.min(200, grossShippingFee)`), but `POST /api/orders` hardcodes `shippingFee = 350` (and ignores parcel weight > 3kg as well).
- **Recommended Solution:** Move weight-based shipping + subsidy calculation into a shared server/client helper (`src/lib/shipping.ts`) and compute `shippingFee` on the server from DB product `weight` values.
- **Verification Procedure:** Place test orders `< Rs. 10,000` (1kg, 4kg) and `>= Rs. 10,000`; assert `checkout` total equals `POST /api/orders` `verifiedTotal`.

### [BIZ-002] Missing Inventory Validation & Atomic Stock Deduction
- **Affected File:** `src/app/api/orders/route.ts:74-218`
- **Severity:** `HIGH` | **Likelihood:** `HIGH` | **Status:** `FAIL`
- **Description:** Orders can be placed for out-of-stock items (`inStock: false`, `stockQuantity: 0`), and `ProductVariant.stockQuantity` is never decremented upon order creation.
- **Recommended Solution:** Validate `dbProd.inStock` and atomically decrement `ProductVariant.stockQuantity` inside `$transaction`, recording `InventoryMovement`.
- **Verification Procedure:** Unit/integration test confirming out-of-stock products return `400`/`409` and valid orders decrement variant stock.

### [BIZ-003] Advance Payment Discount Drift (`2%` Backend vs `5%` Copy)
- **Affected Files:** `src/app/api/orders/route.ts:148-150`, `src/app/checkout/page.tsx:121`, `src/components/cart/CartDrawer.tsx:68`, `src/app/policies/[slug]/page.tsx:79`
- **Severity:** `HIGH` | **Likelihood:** `HIGH` | **Status:** `FAIL`
- **Description:** Prior user customization changed backend/checkout deduction to `2%` while retaining `"Flat 5% OFF"` text. This conflicts with the Master Superprompt's 5% rule and creates potential customer trust/consumer-compliance risk.
- **Recommended Solution:** Confirm whether to restore `5%` deduction (`0.05`) or update all storefront/policy copy to `2%`.
