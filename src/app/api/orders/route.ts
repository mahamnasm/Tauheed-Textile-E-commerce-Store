import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getClientIp, checkRateLimit, rateLimitResponse } from "@/lib/rateLimit";
import { createOrderSchema } from "@/lib/validation";
import { firstZodMessage, zodFieldErrors, internalError } from "@/lib/http";
import { randomInt } from "crypto";
import { calculateShippingQuote, inferItemWeightKg } from "@/lib/shipping";
import { isCouponExpired } from "@/lib/coupon";
import { createOrderAccessToken, orderConfirmationPath } from "@/lib/orderAccess";

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);

  const rateStatus = checkRateLimit(`order_${ip}`, 10, 15 * 60 * 1000);
  if (!rateStatus.success) {
    return rateLimitResponse(
      rateStatus.resetTime,
      "Too many orders submitted from your IP. Please wait a few minutes."
    );
  }

  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }
    const validationResult = createOrderSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: firstZodMessage(validationResult.error),
          validationErrors: zodFieldErrors(validationResult.error),
        },
        { status: 400 }
      );
    }

    const {
      customerName,
      customerPhone,
      guestPhone,
      customerEmail,
      guestEmail,
      shippingAddress,
      address,
      city,
      province,
      postalCode,
      nearestLandmark,
      landmark,
      paymentMethod,
      couponCode,
      items,
      notes,
      customerLocation,
      bankTransferDetails,
    } = validationResult.data;

    // Build automatic customer location metadata (GPS from checkout or free Vercel IP headers)
    let locationTag = "";
    if (customerLocation && typeof customerLocation.lat === "number" && typeof customerLocation.lng === "number") {
      const lat = customerLocation.lat.toFixed(6);
      const lng = customerLocation.lng.toFixed(6);
      const label = customerLocation.label ? `${customerLocation.label} | ` : "";
      locationTag = `[GPS Location: ${label}Map: https://maps.google.com/?q=${lat},${lng}]`;
    } else {
      const ipCity = req.headers.get("x-vercel-ip-city");
      const ipRegion = req.headers.get("x-vercel-ip-country-region");
      const ipCountry = req.headers.get("x-vercel-ip-country");
      const ipLat = req.headers.get("x-vercel-ip-latitude");
      const ipLng = req.headers.get("x-vercel-ip-longitude");
      const parts = [ipCity, ipRegion, ipCountry].filter(Boolean).map((v) => decodeURIComponent(String(v)));
      const mapPart = ipLat && ipLng ? ` | Map: https://maps.google.com/?q=${ipLat},${ipLng}` : "";
      if (parts.length > 0 || mapPart) {
        locationTag = `[Network Location: ${parts.join(", ") || "Pakistan"}${mapPart}]`;
      }
    }
    const combinedStaffNotes = [notes?.trim(), locationTag].filter(Boolean).join(" ") || null;

    const phone = customerPhone || guestPhone || "";
    const shipping = shippingAddress || address || "";

    const isAdvancePayment = ["BANK_TRANSFER", "JAZZCASH", "EASYPAISA"].includes(paymentMethod);
    if (
      isAdvancePayment &&
      (!bankTransferDetails || !bankTransferDetails.proofImage || !bankTransferDetails.proofImage.trim())
    ) {
      return NextResponse.json(
        {
          error:
            "Please attach or upload your payment receipt / transfer screenshot before checkout for order confirmation.",
        },
        { status: 400 }
      );
    }

    const uniqueProductIds = Array.from(new Set(items.map((i) => i.productId)));
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: uniqueProductIds } },
      select: {
        id: true,
        title: true,
        sku: true,
        fabric: true,
        salePrice: true,
        basePrice: true,
        costPrice: true,
        weight: true,
        inStock: true,
        images: {
          select: { url: true },
          take: 1,
        },
        variants: {
          select: {
            id: true,
            size: true,
            color: true,
            stitchedType: true,
            stockQuantity: true,
          },
        },
      },
    });
    const dbProductMap = new Map(dbProducts.map((p) => [p.id, p]));

    if (dbProducts.length !== uniqueProductIds.length) {
      return NextResponse.json(
        { error: "One or more items in your cart are no longer available." },
        { status: 400 }
      );
    }

    let calculatedSubtotal = 0;
    let totalWeightKg = 0;
    const orderItemsData = [];
    const variantDeductions: Array<{ variantId: string; quantity: number; previousQty: number; title: string }> = [];

    for (const item of items) {
      const dbProd = dbProductMap.get(item.productId);
      if (!dbProd) {
        return NextResponse.json({ error: "Invalid product in cart." }, { status: 400 });
      }
      if (!dbProd.inStock) {
        return NextResponse.json(
          { error: `"${dbProd.title}" is currently out of stock.` },
          { status: 400 }
        );
      }

      if (dbProd.variants && dbProd.variants.length > 0) {
        const matchedVariant =
          dbProd.variants.find(
            (v) =>
              (!item.size || v.size.toLowerCase() === item.size.toLowerCase()) &&
              (!item.color || v.color.toLowerCase() === item.color.toLowerCase()) &&
              (!item.stitchedType || v.stitchedType.toLowerCase() === item.stitchedType.toLowerCase())
          ) || dbProd.variants[0];

        if (matchedVariant.stockQuantity < item.quantity) {
          return NextResponse.json(
            { error: `Insufficient stock for "${dbProd.title}". Only ${Math.max(0, matchedVariant.stockQuantity)} left.` },
            { status: 409 }
          );
        }
        variantDeductions.push({
          variantId: matchedVariant.id,
          quantity: item.quantity,
          previousQty: matchedVariant.stockQuantity,
          title: dbProd.title,
        });
      }

      const verifiedUnitPrice =
        dbProd.salePrice && dbProd.salePrice < dbProd.basePrice ? dbProd.salePrice : dbProd.basePrice;
      const itemTotal = verifiedUnitPrice * item.quantity;
      calculatedSubtotal += itemTotal;
      totalWeightKg += inferItemWeightKg(dbProd.weight, dbProd.title) * item.quantity;

      orderItemsData.push({
        productId: item.productId,
        variantDetails:
          item.variantDetails ||
          `Size: ${item.size || "Standard"}, Color: ${item.color || "Standard"}, ${item.stitchedType || "Unstitched"}`,
        price: verifiedUnitPrice,
        costPrice: dbProd.costPrice || 0,
        quantity: item.quantity,
        total: itemTotal,
      });
    }

    const { shippingFee } = calculateShippingQuote(calculatedSubtotal, city, totalWeightKg);

    let discountAmount = 0;
    let couponIdToIncrement: string | null = null;

    if (couponCode) {
      const cleanCoupon = couponCode.trim().toUpperCase();
      const dbCoupon = await prisma.coupon.findUnique({ where: { code: cleanCoupon } });
      if (
        dbCoupon &&
        dbCoupon.isActive &&
        !isCouponExpired(dbCoupon.expiresAt) &&
        (!dbCoupon.usageLimit || dbCoupon.usedCount < dbCoupon.usageLimit) &&
        (!dbCoupon.minOrderValue || calculatedSubtotal >= dbCoupon.minOrderValue)
      ) {
        if (dbCoupon.discountType === "PERCENTAGE") {
          discountAmount = Math.round((calculatedSubtotal * dbCoupon.discountValue) / 100);
          if (dbCoupon.maxDiscount && discountAmount > dbCoupon.maxDiscount) {
            discountAmount = dbCoupon.maxDiscount;
          }
        } else {
          discountAmount = Math.min(calculatedSubtotal, dbCoupon.discountValue);
        }
        couponIdToIncrement = dbCoupon.id;
      }
    }

    if (isAdvancePayment) {
      discountAmount += Math.round(calculatedSubtotal * 0.02);
    }

    const codHandlingFee = paymentMethod === "COD" ? Math.round(calculatedSubtotal * 0.04) : 0;
    const calculatedTotal = Math.max(0, calculatedSubtotal + shippingFee + codHandlingFee - discountAmount);

    const order = await prisma.$transaction(async (tx) => {
      for (const stockItem of variantDeductions) {
        const updatedVariant = await tx.productVariant.updateMany({
          where: {
            id: stockItem.variantId,
            stockQuantity: { gte: stockItem.quantity },
          },
          data: {
            stockQuantity: { decrement: stockItem.quantity },
          },
        });
        if (updatedVariant.count === 0) {
          throw new Error("OUT_OF_STOCK");
        }
        await tx.inventoryMovement.create({
          data: {
            variantId: stockItem.variantId,
            changeQty: -stockItem.quantity,
            previousQty: stockItem.previousQty,
            newQty: stockItem.previousQty - stockItem.quantity,
            type: "SALE",
            reason: `Customer Order (${stockItem.title})`,
            staffName: "Storefront Checkout",
          },
        });
      }

      if (couponIdToIncrement) {
        const fresh = await tx.coupon.findUnique({ where: { id: couponIdToIncrement } });
        if (
          !fresh ||
          !fresh.isActive ||
          isCouponExpired(fresh.expiresAt) ||
          (fresh.usageLimit && fresh.usedCount >= fresh.usageLimit)
        ) {
          throw new Error("COUPON_EXHAUSTED");
        }
        await tx.coupon.update({
          where: { id: couponIdToIncrement },
          data: { usedCount: { increment: 1 } },
        });
      }

      let created = null;
      for (let attempt = 0; attempt < 5; attempt++) {
        const orderNumber = `TT-${new Date().getFullYear()}-${randomInt(100000, 1000000)}`;
        try {
          created = await tx.order.create({
            data: {
              orderNumber,
              customerName,
              guestPhone: phone,
              guestEmail: customerEmail || guestEmail || null,
              address: shipping,
              landmark: nearestLandmark || landmark || null,
              city,
              province: province || "Punjab",
              postalCode: postalCode || null,
              paymentMethod: paymentMethod || "COD",
              paymentStatus: isAdvancePayment ? "VERIFICATION_PENDING" : "PENDING",
              orderStatus: "PENDING",
              subtotal: calculatedSubtotal,
              shippingFee,
              discount: discountAmount,
              total: calculatedTotal,
              staffNotes: combinedStaffNotes,
              items: { create: orderItemsData },
              ...(isAdvancePayment && bankTransferDetails
                ? {
                    bankTransferProof: {
                      create: {
                        transactionRef: bankTransferDetails.transactionRef || bankTransferDetails.referenceNumber || "PENDING_PROOF",
                        proofImage: bankTransferDetails.proofImage || "",
                        status: "PENDING",
                        adminNotes: bankTransferDetails.bankName
                          ? `Method: ${paymentMethod} (${bankTransferDetails.bankName})`
                          : `Method: ${paymentMethod}`,
                      },
                    },
                  }
                : {}),
            },
          });
          break;
        } catch (err: unknown) {
          const code = typeof err === "object" && err && "code" in err ? (err as { code?: string }).code : "";
          if (code === "P2002" && attempt < 4) continue;
          throw err;
        }
      }

      if (!created) {
        throw new Error("ORDER_NUMBER_FAILED");
      }
      return created;
    });

    let notificationStatus = null;
    try {
      const richNotificationItems = orderItemsData.map((oi) => {
        const dbProd = dbProductMap.get(oi.productId);
        return {
          ...oi,
          title: dbProd?.title || "Luxury Dress",
          sku: dbProd?.sku || "",
          fabric: dbProd?.fabric || "",
          imageUrl: dbProd?.images?.[0]?.url || "",
        };
      });

      const { triggerOrderConfirmationNotifications } = await import("@/lib/orderNotificationService");
      notificationStatus = await triggerOrderConfirmationNotifications({
        ...order,
        items: richNotificationItems,
        bankTransferDetails: bankTransferDetails || null,
      });
    } catch (notifErr) {
      console.error("Automated notification warning:", notifErr);
    }

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      orderId: order.id,
      accessToken: createOrderAccessToken(order.orderNumber),
      confirmationPath: orderConfirmationPath(order.orderNumber),
      whatsappUrl: notificationStatus?.whatsappUrl,
      verifiedTotal: calculatedTotal,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "";
    if (message === "OUT_OF_STOCK") {
      return NextResponse.json(
        { error: "One or more items just sold out. Please review your bag and try again." },
        { status: 409 }
      );
    }
    if (message === "COUPON_EXHAUSTED") {
      return NextResponse.json(
        { error: "This coupon is no longer available. Please remove it and try again." },
        { status: 409 }
      );
    }
    return internalError("Order creation error:", error);
  }
}
