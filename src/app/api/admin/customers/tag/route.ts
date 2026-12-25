import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { internalError, jsonError } from "@/lib/http";

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  try {
    const body = await req.json();
    const { userId, tags } = body;

    if (!userId || tags === undefined) {
      return jsonError("User ID and tags are required.", 400);
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { tags: String(tags).trim() },
    });

    return NextResponse.json({ success: true, user: updated });
  } catch (err: unknown) {
    return internalError("PATCH /api/admin/customers/tag error:", err);
  }
}
