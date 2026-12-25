import React from "react";
import { prisma } from "@/lib/prisma";
import AdminReturnsClientView from "@/components/admin/AdminReturnsClientView";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminReturnsPage() {
  let returns: any[] = [];
  try {
    returns = await prisma.returnRequest.findMany({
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
    });
  } catch (err: any) {
    console.warn("Admin Returns: DB cold start or offline:", err?.message || err);
  }

  return <AdminReturnsClientView initialReturns={returns as any} />;
}
