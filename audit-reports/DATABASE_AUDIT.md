# Database & Data Integrity Audit — Tauheed Textile

**Audit Date:** 2026-12-25  
**Engine:** PostgreSQL (Neon Pooler) via Prisma `5.22.0` (`prisma/schema.prisma`, 360 lines)

---

## 1. Schema & Integrity Assessment

| Area | Status | Evidence |
|---|---|---|
| Primary Keys & Foreign Keys | **PASS** | UUID primary keys (`@id @default(uuid())`) and explicit `@relation` FKs across all 16 models. |
| Indexes on Hot Queries | **PASS** | `Product`, `Order`, `OrderItem`, `Review`, `InventoryMovement`, `ReturnRequest`, `WatchBuyVideo` all define `@@index` on foreign keys and filter columns (`createdAt`, `orderStatus`, `orderNumber`, `inStock`, `basePrice`). |
| Order Creation Atomicity | **PASS (for order/coupon)** | `POST /api/orders` uses `prisma.$transaction` with `P2002` retry loop for `orderNumber` and atomic `usedCount` check/increment. |
| Product Deletion Referential Safety | **PASS** | `OrderItem.product` intentionally omits `onDelete: Cascade`; `DELETE /api/admin/products` checks `orderItems` count and archives (`inStock: false`) instead of hard-deleting historical order items. |
| Inventory Consistency & Stock Deduction | **FAIL** | `POST /api/orders` never validates variant `stockQuantity` or `Product.inStock`, and never decrements stock or logs `InventoryMovement`. |
| Abandoned Cart Unbounded Growth | **FAIL** | `AbandonedCart` has no `@@index([lastActiveAt])` or automated cleanup/retention job. |
| Receipt Blob Storage in DB | **MEDIUM / INFO** | `BankTransferProof.proofImage` stores full base64 data URLs in PostgreSQL in production (`upload-receipt/route.ts`), bloating table size over time. |
| Backup & Recovery Verification | **NEEDS ACCESS** | Neon automated point-in-time recovery / backup schedule requires Neon dashboard verification. |

---

## 2. Detailed Database Findings

### [DB-001] No Transactional Inventory Reservation or Stock Decrement on Order Creation
- **Affected File:** `src/app/api/orders/route.ts:138-218`, `prisma/schema.prisma:149-176`
- **Severity:** `HIGH` | **Likelihood:** `HIGH` | **Status:** `FAIL`
- **Description:** `ProductVariant` defines `stockQuantity` and `reservedStock`, and `InventoryMovement` exists to track stock changes. However, `POST /api/orders` neither checks `dbProd.inStock` / variant stock nor decrements `stockQuantity` inside `$transaction`.
- **Reproduction Steps:** Place an order for a product with `inStock: false` or `stockQuantity: 0`; order succeeds with HTTP `200`.
- **Business Impact:** Overselling out-of-stock dresses, inaccurate warehouse counts, and dead `InventoryMovement` audit history for customer orders.
- **Recommended Solution:** Inside `prisma.$transaction`, atomically verify and decrement `ProductVariant.stockQuantity` (using conditional `updateMany` with `stockQuantity: { gte: item.quantity }`) and insert `InventoryMovement` records.
- **Verification Procedure:** Place concurrent orders for a variant with `stockQuantity: 1`; confirm first succeeds and second returns `409 Conflict`.

### [DB-002] Base64 Payment Receipts Stored Directly in PostgreSQL (`BankTransferProof.proofImage`)
- **Affected File:** `src/app/api/orders/upload-receipt/route.ts:56-75`, `prisma/schema.prisma:233-243`
- **Severity:** `MEDIUM` | **Likelihood:** `HIGH` | **Status:** `FAIL`
- **Description:** In production (`NODE_ENV === "production"`), `upload-receipt` returns a base64 `data:` URI up to ~13MB (from 10MB file), which is persisted directly into `BankTransferProof.proofImage`.
- **Business Impact:** Rapid Neon database storage bloat and slow `GET /api/admin/orders/list` responses (which `include: { bankTransferProof: true }` on up to 100 orders at once).
- **Recommended Solution:** Upload payment receipts to private cloud object storage (e.g., Cloudinary authenticated/private folder or S3/R2) and store only the reference/URL; serve via admin-authenticated proxy.
- **Verification Procedure:** Upload receipt in checkout, inspect `BankTransferProof.proofImage` length (`< 500` chars URL) and confirm unauthenticated direct access is blocked.

### [DB-003] Missing Index on `AbandonedCart.lastActiveAt` & `Product.sku` Lookup Performance
- **Affected File:** `prisma/schema.prisma:347-359`
- **Severity:** `LOW` | **Likelihood:** `MEDIUM` | **Status:** `INFO`
- **Description:** `GET /api/cart/abandoned` sorts by `lastActiveAt desc`, which lacks `@@index([lastActiveAt])`.
- **Recommended Solution:** Add `@@index([lastActiveAt])` and a periodic cleanup for carts older than 30–60 days.
