import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireFulfillmentStaff } from "@/lib/requireAdmin";
import { internalError, jsonError } from "@/lib/http";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search")?.trim();

    const where: Record<string, unknown> = {};
    if (status && status !== "ALL") {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
        { customerPhone: { contains: search } },
      ];
    }

    const returns = await prisma.returnRequest.findMany({
      where,
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            total: true,
            orderStatus: true,
            city: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ success: true, returns });
  } catch (err: unknown) {
    return internalError("GET /api/admin/returns error:", err);
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireFulfillmentStaff(req);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const {
      orderNumber,
      customerName,
      customerPhone,
      customerEmail,
      reason,
      returnType = "EXCHANGE",
      refundAmount = 0,
      adminNotes,
    } = body;

    if (!orderNumber || !customerName || !reason) {
      return jsonError("Order Number, Customer Name, and Reason are required.", 400);
    }

    // Attempt to link to existing order
    const order = await prisma.order.findUnique({
      where: { orderNumber: orderNumber.trim() },
    });

    if (!order) {
      return jsonError(`Order "${orderNumber}" not found in database.`, 404);
    }

    const returnRequest = await prisma.returnRequest.create({
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerName: customerName.trim(),
        customerPhone: customerPhone ? customerPhone.trim() : order.guestPhone,
        customerEmail: customerEmail ? customerEmail.trim() : order.guestEmail,
        reason: reason.trim(),
        returnType,
        status: "PENDING",
        refundAmount: parseFloat(String(refundAmount)) || 0,
        adminNotes: adminNotes ? adminNotes.trim() : null,
      },
      include: {
        order: true,
      },
    });

    return NextResponse.json({ success: true, returnRequest });
  } catch (err: unknown) {
    return internalError("POST /api/admin/returns error:", err);
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireFulfillmentStaff(req);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const { id, status, adminNotes, refundAmount } = body;

    if (!id) {
      return jsonError("Return Request ID is required.", 400);
    }

    const updateData: Record<string, unknown> = {};
    if (status) updateData.status = String(status).trim().toUpperCase();
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes ? String(adminNotes).trim() : null;
    if (refundAmount !== undefined) updateData.refundAmount = parseFloat(String(refundAmount)) || 0;

    const updated = await prisma.returnRequest.update({
      where: { id },
      data: updateData,
      include: { order: true },
    });

    return NextResponse.json({ success: true, returnRequest: updated });
  } catch (err: unknown) {
    return internalError("PATCH /api/admin/returns error:", err);
  }
}
