import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { calculateShippingQuote, inferItemWeightKg } from "@/lib/shipping";
import { isCouponExpired } from "@/lib/coupon";

const mockFindMany = vi.fn();
const mockTransaction = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    product: { findMany: (...args: unknown[]) => mockFindMany(...args) },
    coupon: { findUnique: vi.fn() },
    $transaction: (...args: unknown[]) => mockTransaction(...args),
  },
}));

vi.mock("@/lib/orderNotificationService", () => ({
  triggerOrderConfirmationNotifications: vi.fn().mockResolvedValue({ whatsappUrl: "https://wa.me/test" }),
}));

import { POST as createOrder } from "@/app/api/orders/route";

describe("Phase B Business Logic Hardening", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("matches checkout weight-based shipping & Rs. 200 subsidy", () => {
    expect(calculateShippingQuote(10000, "Lahore", 2.0).shippingFee).toBe(0);
    expect(calculateShippingQuote(5000, "Karachi", 1.0).shippingFee).toBe(150);
    expect(calculateShippingQuote(5000, "Lahore", 2.5).shippingFee).toBe(250);
    expect(calculateShippingQuote(5000, "Lahore", 6.0).shippingFee).toBe(450);
    expect(inferItemWeightKg(null, "Bridal Velvet Maxi")).toBe(1.8);
    expect(inferItemWeightKg(2.4, "Bridal Velvet Maxi")).toBe(2.4);
  });

  it("detects expired coupons while permitting valid or undated coupons", () => {
    const now = Date.parse("2026-12-25T12:00:00Z");
    expect(isCouponExpired("2026-12-24T23:59:59Z", now)).toBe(true);
    expect(isCouponExpired("2026-12-26T23:59:59Z", now)).toBe(false);
    expect(isCouponExpired(null, now)).toBe(false);
    expect(isCouponExpired("", now)).toBe(false);
  });

  it("blocks orders for out-of-stock products (inStock: false)", async () => {
    mockFindMany.mockResolvedValue([
      {
        id: "prod-1",
        title: "Crimson Velvet",
        sku: "CV-01",
        fabric: "Velvet",
        salePrice: null,
        basePrice: 8000,
        costPrice: 4000,
        weight: 1.5,
        inStock: false,
        images: [],
        variants: [],
      },
    ]);

    const req = new NextRequest("http://localhost:3000/api/orders", {
      method: "POST",
      body: JSON.stringify({
        customerName: "Ayesha Khan",
        customerPhone: "03001234567",
        shippingAddress: "House 12, DHA Phase 5",
        city: "Lahore",
        paymentMethod: "COD",
        items: [{ productId: "prod-1", quantity: 1 }],
      }),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain("out of stock");
  });

  it("atomically decrements variant stock and logs InventoryMovement on valid order", async () => {
    mockFindMany.mockResolvedValue([
      {
        id: "prod-2",
        title: "Ivory Lawn",
        sku: "IL-02",
        fabric: "Lawn",
        salePrice: null,
        basePrice: 6000,
        costPrice: 3000,
        weight: 1.0,
        inStock: true,
        images: [],
        variants: [
          {
            id: "var-1",
            size: "Medium",
            color: "Ivory",
            stitchedType: "Stitched",
            stockQuantity: 3,
          },
        ],
      },
    ]);

    const mockUpdateMany = vi.fn().mockResolvedValue({ count: 1 });
    const mockMovementCreate = vi.fn().mockResolvedValue({});
    const mockOrderCreate = vi.fn().mockResolvedValue({
      id: "ord-1",
      orderNumber: "TT-2026-123456",
      subtotal: 6000,
      shippingFee: 150,
      discount: 0,
      total: 6390,
      paymentMethod: "COD",
      customerName: "Ayesha Khan",
      guestPhone: "03001234567",
      address: "House 12, DHA Phase 5",
      city: "Lahore",
    });

    mockTransaction.mockImplementation(async (cb: (tx: unknown) => Promise<unknown>) => {
      return cb({
        productVariant: { updateMany: mockUpdateMany },
        inventoryMovement: { create: mockMovementCreate },
        order: { create: mockOrderCreate },
      });
    });

    const req = new NextRequest("http://localhost:3000/api/orders", {
      method: "POST",
      body: JSON.stringify({
        customerName: "Ayesha Khan",
        customerPhone: "03001234567",
        shippingAddress: "House 12, DHA Phase 5",
        city: "Karachi",
        paymentMethod: "COD",
        items: [{ productId: "prod-2", size: "Medium", color: "Ivory", stitchedType: "Stitched", quantity: 2 }],
      }),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(mockUpdateMany).toHaveBeenCalledWith({
      where: { id: "var-1", stockQuantity: { gte: 2 } },
      data: { stockQuantity: { decrement: 2 } },
    });
    expect(mockMovementCreate).toHaveBeenCalledTimes(1);
    // 6000 * 2 = 12000 (>= 10000 free shipping) + 4% COD (480) = 12480
    expect(data.verifiedTotal).toBe(12480);
  });
});
