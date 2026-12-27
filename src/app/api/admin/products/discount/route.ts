import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { internalError, jsonError } from "@/lib/http";
import { calculateDiscountedPrice, clampDiscountPercent } from "@/lib/discount";
import { triggerAutoSeoAndIndexing } from "@/lib/autoIndexing";

type DiscountScope = "ALL" | "CATEGORY" | "COLLECTION" | "SELECTED";
type DiscountAction = "APPLY" | "REMOVE";

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const action = String(body.action || "").toUpperCase() as DiscountAction;
    const scope = String(body.scope || "ALL").toUpperCase() as DiscountScope;
    const categoryId = body.categoryId ? String(body.categoryId) : undefined;
    const collectionId = body.collectionId ? String(body.collectionId) : undefined;
    const productIds = Array.isArray(body.productIds)
      ? body.productIds.map((id: unknown) => String(id)).filter(Boolean)
      : [];

    if (action !== "APPLY" && action !== "REMOVE") {
      return jsonError("Invalid action. Expected APPLY or REMOVE.", 400);
    }

    let discountPercent = 0;
    if (action === "APPLY") {
      const parsedPct = parseFloat(String(body.discountPercent ?? ""));
      if (!Number.isFinite(parsedPct) || parsedPct <= 0 || parsedPct >= 100) {
        return jsonError("Discount percentage must be between 1 and 99.", 400);
      }
      discountPercent = clampDiscountPercent(parsedPct);
    }

    const where: Record<string, unknown> = {
      status: { not: "ARCHIVED" },
    };

    if (scope === "CATEGORY") {
      if (!categoryId) return jsonError("Category is required for category scope.", 400);
      where.categoryId = categoryId;
    } else if (scope === "COLLECTION") {
      if (!collectionId) return jsonError("Collection is required for collection scope.", 400);
      where.collectionId = collectionId;
    } else if (scope === "SELECTED") {
      if (productIds.length === 0) {
        return jsonError("Select at least one product to update.", 400);
      }
      where.id = { in: productIds };
    }

    const targetProducts = await prisma.product.findMany({
      where,
      select: {
        id: true,
        basePrice: true,
        comparePrice: true,
        salePrice: true,
        isSale: true,
      },
    });

    if (targetProducts.length === 0) {
      return NextResponse.json({
        success: true,
        updatedCount: 0,
        updatedProducts: [],
        message: "No matching products found.",
      });
    }

    const updates: Array<{
      id: string;
      basePrice: number;
      comparePrice: number | null;
      salePrice: number | null;
      isSale: boolean;
    }> = [];

    for (const p of targetProducts) {
      if (action === "APPLY") {
        // Use existing comparePrice as the original price if already discounted, otherwise current basePrice
        const originalPrice =
          p.comparePrice && p.comparePrice > p.basePrice
            ? p.comparePrice
            : p.basePrice;

        if (!originalPrice || originalPrice <= 0) continue;

        const newBasePrice = calculateDiscountedPrice(originalPrice, discountPercent);
        updates.push({
          id: p.id,
          basePrice: newBasePrice,
          comparePrice: originalPrice,
          salePrice: null,
          isSale: true,
        });
      } else {
        // REMOVE discount and restore original comparePrice if present
        if (p.comparePrice && p.comparePrice > 0) {
          updates.push({
            id: p.id,
            basePrice: p.comparePrice,
            comparePrice: null,
            salePrice: null,
            isSale: false,
          });
        } else if (p.salePrice !== null || p.isSale) {
          updates.push({
            id: p.id,
            basePrice: p.basePrice,
            comparePrice: null,
            salePrice: null,
            isSale: false,
          });
        }
      }
    }

    if (updates.length > 0) {
      await prisma.$transaction(
        updates.map((u) =>
          prisma.product.update({
            where: { id: u.id },
            data: {
              basePrice: u.basePrice,
              comparePrice: u.comparePrice,
              salePrice: u.salePrice,
              isSale: u.isSale,
            },
          })
        )
      );

      await triggerAutoSeoAndIndexing();
    }

    return NextResponse.json({
      success: true,
      updatedCount: updates.length,
      updatedProducts: updates,
      message:
        action === "APPLY"
          ? `Applied ${discountPercent}% off to ${updates.length} product${updates.length === 1 ? "" : "s"}.`
          : `Removed discounts and restored original prices on ${updates.length} product${updates.length === 1 ? "" : "s"}.`,
    });
  } catch (err: unknown) {
    return internalError("POST /api/admin/products/discount error:", err);
  }
}
