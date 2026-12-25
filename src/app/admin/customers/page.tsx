import React from "react";
import { prisma } from "@/lib/prisma";
import AdminCustomersClientView from "@/components/admin/AdminCustomersClientView";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminCustomersPage() {
  let users: any[] = [];

  try {
    const fetchedUsers = await prisma.user.findMany({
      where: { role: "CUSTOMER" },
      include: {
        orders: {
          select: {
            id: true,
            orderNumber: true,
            total: true,
            orderStatus: true,
            paymentMethod: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    if (fetchedUsers) users = fetchedUsers;
  } catch (err: any) {
    console.warn("Admin Customers: DB cold start or offline:", err?.message || err);
  }

  return <AdminCustomersClientView initialUsers={users as any} />;
}
