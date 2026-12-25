import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireSuperAdmin } from "@/lib/requireAdmin";
import { internalError, jsonError } from "@/lib/http";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const staffUsers = await prisma.user.findMany({
      where: {
        role: { in: ["ADMIN", "SUPER_ADMIN", "FULFILLMENT_STAFF", "CATALOG_MANAGER", "STAFF"] },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    const activeSessionTier = auth.session.role || "Super Admin";

    return NextResponse.json({
      success: true,
      currentTier: activeSessionTier,
      staffUsers,
      availableTiers: [
        { tier: "Super Admin", description: "Unrestricted master access: Security, payments, full catalog, and database logs." },
        { tier: "Fulfillment Staff", description: "Order status updates, dispatching, and printable packing slips/commercial invoices." },
        { tier: "Catalog Manager", description: "Dress creation, photo gallery ordering, fabric editing, and category tags." },
        { tier: "Support Staff", description: "Review moderation and customer care returns." },
      ],
    });
  } catch (err: unknown) {
    return internalError("GET /api/admin/staff error:", err);
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireSuperAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const { userId, newRole } = body;

    if (!userId || !newRole) {
      return jsonError("User ID and new Role are required.", 400);
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { role: String(newRole).trim().toUpperCase() },
      select: { id: true, name: true, email: true, role: true },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (err: unknown) {
    return internalError("PATCH /api/admin/staff error:", err);
  }
}
