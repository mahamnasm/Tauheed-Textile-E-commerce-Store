import React from "react";
import { prisma } from "@/lib/prisma";
import AdminDashboardClientView from "@/components/admin/AdminDashboardClientView";
import { getLatestIntrusionAlert } from "@/lib/adminSecurityStore";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function AdminDashboardPage() {
  let orders: any[] = [];
  let variants: any[] = [];
  let bankProofs: any[] = [];
  let latestSecurityAlert: any = null;
  let dbOffline = false;

  try {
    const [fetchedOrders, fetchedVariants, fetchedProofs, fetchedAlert] = await Promise.all([
      prisma.order.findMany({
        include: { items: true },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.productVariant.findMany({
        where: { stockQuantity: { lte: 15 } },
        include: {
          product: {
            select: { title: true, sku: true, lowStockThreshold: true },
          },
        },
        orderBy: { stockQuantity: "asc" },
        take: 50,
      }),
      prisma.bankTransferProof.findMany({
        where: { status: "PENDING" },
        select: { id: true },
        take: 50,
      }),
      getLatestIntrusionAlert().catch(() => null),
    ]);

    if (fetchedOrders) orders = fetchedOrders;
    if (fetchedVariants) variants = fetchedVariants;
    if (fetchedProofs) bankProofs = fetchedProofs;
    if (fetchedAlert) latestSecurityAlert = fetchedAlert;
  } catch (err: any) {
    console.warn("Admin Dashboard: Database connection cold-start or offline:", err?.message || err);
    dbOffline = true;
  }

  const totalRevenue = (orders || []).reduce((sum, o) => sum + (o.total || 0), 0);
  const totalOrders = (orders || []).length;
  const codOrdersCount = (orders || []).filter((o) => o.paymentMethod === "COD").length;
  const prepaidOrdersCount = (orders || []).filter((o) => o.paymentMethod !== "COD").length;
  
  // Date-based revenue calculations (Daily, Monthly, Average Order Value)
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dailyOrders = (orders || []).filter((o) => new Date(o.createdAt) >= startOfToday);
  const dailyRevenue = dailyOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthlyOrders = (orders || []).filter((o) => new Date(o.createdAt) >= startOfMonth);
  const monthlyRevenue = monthlyOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  // Low stock calculation grounded in product.lowStockThreshold
  const lowStockItems = (variants || []).filter(
    (v) => (v.stockQuantity ?? 0) <= (v.product?.lowStockThreshold ?? 5)
  );
  const lowStockCount = lowStockItems.length;

  const pendingBankProofsCount = (bankProofs || []).length;
  const recentOrders = (orders || []).slice(0, 6);

  return (
    <AdminDashboardClientView
      totalRevenue={totalRevenue}
      totalOrders={totalOrders}
      dailyRevenue={dailyRevenue}
      dailyOrdersCount={dailyOrders.length}
      monthlyRevenue={monthlyRevenue}
      monthlyOrdersCount={monthlyOrders.length}
      averageOrderValue={averageOrderValue}
      codOrdersCount={codOrdersCount}
      prepaidOrdersCount={prepaidOrdersCount}
      lowStockCount={lowStockCount}
      lowStockItems={lowStockItems}
      pendingBankProofsCount={pendingBankProofsCount}
      recentOrders={recentOrders}
      latestSecurityAlert={latestSecurityAlert}
      dbOffline={dbOffline}
    />
  );
}
