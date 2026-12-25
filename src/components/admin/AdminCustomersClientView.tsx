"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  AlertOctagon,
  Star,
  ExternalLink,
  Receipt,
  Phone,
  Mail,
  Calendar,
  X,
  ShieldAlert,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Tag
} from "lucide-react";
import toast from "react-hot-toast";

interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  tags?: string | null;
  createdAt: string | Date;
  orders: any[];
}

export default function AdminCustomersClientView({
  initialUsers = [],
}: {
  initialUsers: CustomerUser[];
}) {
  const [users, setUsers] = useState<CustomerUser[]>(initialUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [tagFilter, setTagFilter] = useState("ALL");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerUser | null>(null);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Compute stats
  const totalCustomers = users.length;
  const repeatBuyersCount = users.filter((u) => u.orders && u.orders.length > 1).length;
  const totalLtvAll = users.reduce((acc, u) => {
    const userTotal = (u.orders || []).reduce((sum: number, o: any) => sum + (o.total || 0), 0);
    return acc + userTotal;
  }, 0);

  const handleToggleCodBlacklist = async (user: CustomerUser) => {
    const isCurrentlyBlacklisted = user.tags?.includes("COD_BLACKLIST");
    const newTags = isCurrentlyBlacklisted
      ? (user.tags || "").replace("COD_BLACKLIST", "").trim()
      : `${user.tags || ""} COD_BLACKLIST`.trim();

    setUpdatingId(user.id);
    try {
      const res = await fetch("/api/admin/customers/tag", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, tags: newTags }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update customer status");
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, tags: newTags } : u))
      );

      if (isCurrentlyBlacklisted) {
        toast.success(`Removed COD restriction for ${user.name}`);
      } else {
        toast.success(`Blocked COD for ${user.name} (Fraud Protection Active)`);
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to toggle COD restriction");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenOrderHistory = (user: CustomerUser) => {
    setSelectedCustomer(user);
    setIsOrderHistoryOpen(true);
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phone && u.phone.includes(q));

    let matchesTag = true;
    if (tagFilter === "VIP") {
      matchesTag = (u.orders || []).length >= 3;
    } else if (tagFilter === "REPEAT") {
      matchesTag = (u.orders || []).length > 1;
    } else if (tagFilter === "COD_BLACKLIST") {
      matchesTag = (u.tags || "").includes("COD_BLACKLIST");
    }

    return matchesSearch && matchesTag;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-sand-300 pb-5">
        <div>
          <span className="text-xs font-bold tracking-widest uppercase text-gold-700 bg-gold-50 border border-gold-200 px-2.5 py-0.5 rounded-md inline-flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-gold-600" />
            CRM &amp; Customer Lifetime Value (LTV)
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brand-950 mt-1">
            Registered Customers &amp; Spend Profiles
          </h1>
          <p className="text-xs text-brand-600 mt-1">
            Searchable customer directory, repeat order analytics, customer lifetime value (LTV), and COD fraud blacklist control.
          </p>
        </div>
      </div>

      {/* High-level CRM Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-sand-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-brand-500 uppercase tracking-wider">Total Registered Clients</span>
          <div className="text-2xl font-serif font-bold text-brand-950">{totalCustomers} Profiles</div>
          <p className="text-[11px] text-brand-600">Active boutique customer accounts</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-sand-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-brand-500 uppercase tracking-wider">Repeat Buyers (LTV)</span>
          <div className="text-2xl font-serif font-bold text-emerald-800">{repeatBuyersCount} Patrons</div>
          <p className="text-[11px] text-emerald-700 font-medium">Clients with multiple order bookings</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-sand-200 shadow-xs space-y-1">
          <span className="text-xs font-semibold text-brand-500 uppercase tracking-wider">Total Client LTV Recorded</span>
          <div className="text-2xl font-serif font-bold text-brand-950">PKR {totalLtvAll.toLocaleString()}</div>
          <p className="text-[11px] text-blue-700 font-medium">Aggregated lifetime spend</p>
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="bg-white rounded-2xl border border-sand-200 p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, phone number, or email..."
            className="w-full pl-10 pr-4 py-2 bg-sand-50 border border-sand-300 rounded-xl text-xs text-brand-950 placeholder-brand-400 focus:outline-none focus:border-gold-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            className="p-2 border border-sand-300 rounded-xl bg-sand-50 text-xs font-bold text-brand-950"
          >
            <option value="ALL">All Clients ({users.length})</option>
            <option value="REPEAT">Repeat Buyers (2+ Orders)</option>
            <option value="VIP">VIP Clients (3+ Orders)</option>
            <option value="COD_BLACKLIST">COD Blacklisted</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-sand-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-sand-50 text-brand-800 uppercase text-[10px] font-bold">
              <tr>
                <th className="p-3">Customer Profile</th>
                <th className="p-3">Contact Details</th>
                <th className="p-3">Orders Count</th>
                <th className="p-3">Lifetime Value (LTV)</th>
                <th className="p-3">COD Security Status</th>
                <th className="p-3 text-center">Order History</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-sand-400 text-xs">
                    No customer profiles found matching your search.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const userOrders = u.orders || [];
                  const userLtv = userOrders.reduce((sum: number, o: any) => sum + (o.total || 0), 0);
                  const isBlacklisted = (u.tags || "").includes("COD_BLACKLIST");
                  const isVip = userOrders.length >= 3;

                  return (
                    <tr key={u.id} className="hover:bg-sand-50/60 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-sand-100 border border-sand-300 flex items-center justify-center font-bold text-brand-900 shrink-0">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-brand-950 flex items-center gap-1.5">
                              <span>{u.name}</span>
                              {isVip && (
                                <span className="px-1.5 py-0.5 rounded bg-gold-100 text-gold-900 text-[9px] font-black border border-gold-300">
                                  VIP
                                </span>
                              )}
                            </p>
                            <p className="text-[10px] text-brand-400 font-mono">
                              Member since {new Date(u.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="p-3 space-y-0.5">
                        <p className="font-mono text-brand-900 font-medium">{u.phone || "No phone linked"}</p>
                        <p className="text-[11px] text-brand-500">{u.email}</p>
                      </td>

                      <td className="p-3">
                        <span className="font-bold font-mono text-brand-950 text-xs">
                          {userOrders.length} {userOrders.length === 1 ? "order" : "orders"}
                        </span>
                      </td>

                      <td className="p-3">
                        <span className="font-serif font-bold text-brand-950 text-xs">
                          PKR {userLtv.toLocaleString()}
                        </span>
                      </td>

                      <td className="p-3">
                        <button
                          type="button"
                          disabled={updatingId === u.id}
                          onClick={() => handleToggleCodBlacklist(u)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                            isBlacklisted
                              ? "bg-rose-100 text-rose-900 border border-rose-300 hover:bg-rose-200"
                              : "bg-emerald-100 text-emerald-900 border border-emerald-300 hover:bg-emerald-200"
                          }`}
                        >
                          {isBlacklisted ? (
                            <>
                              <AlertOctagon className="w-3 h-3 text-rose-700" />
                              <span>COD Blocked</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                              <span>COD Allowed</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleOpenOrderHistory(u)}
                          className="px-3 py-1.5 rounded-lg bg-brand-900 hover:bg-black text-sand-50 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          View History ({userOrders.length})
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Order History Modal */}
      {isOrderHistoryOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-brand-950/70 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 border border-sand-200 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="border-b border-sand-200 pb-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-gold-700 uppercase tracking-widest">Client Dossier</span>
                <h3 className="font-serif font-bold text-xl text-brand-950">{selectedCustomer.name}</h3>
                <p className="text-xs text-brand-600 font-mono">{selectedCustomer.phone} • {selectedCustomer.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOrderHistoryOpen(false)}
                className="p-1 rounded-full text-brand-600 hover:bg-sand-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lifetime Summary */}
            <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-sand-50 border border-sand-200 text-xs">
              <div>
                <span className="text-brand-500 text-[11px]">Total Completed Bookings:</span>
                <p className="font-bold text-brand-950 text-base">{selectedCustomer.orders.length} Orders</p>
              </div>
              <div>
                <span className="text-brand-500 text-[11px]">Cumulative Lifetime Spend:</span>
                <p className="font-serif font-bold text-brand-950 text-base">
                  PKR {selectedCustomer.orders.reduce((sum, o) => sum + (o.total || 0), 0).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Orders Table */}
            <div className="space-y-2">
              <h4 className="font-serif font-bold text-sm text-brand-950 flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-gold-600" /> Historical Order Manifests
              </h4>

              <div className="border border-sand-200 rounded-xl overflow-hidden">
                {selectedCustomer.orders.length === 0 ? (
                  <div className="p-6 text-center text-xs text-sand-400">
                    No orders recorded under this user profile yet.
                  </div>
                ) : (
                  <table className="w-full text-xs text-left">
                    <thead className="bg-sand-100 text-brand-900 uppercase text-[10px] font-bold">
                      <tr>
                        <th className="p-2.5">Order #</th>
                        <th className="p-2.5">Date</th>
                        <th className="p-2.5">Status</th>
                        <th className="p-2.5">Method</th>
                        <th className="p-2.5 text-right">Total (PKR)</th>
                        <th className="p-2.5 text-center">Slip</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand-200 bg-white">
                      {selectedCustomer.orders.map((o: any) => (
                        <tr key={o.id} className="hover:bg-sand-50/60">
                          <td className="p-2.5 font-bold font-mono text-brand-950">{o.orderNumber}</td>
                          <td className="p-2.5 text-brand-600 font-mono text-[11px]">
                            {new Date(o.createdAt).toLocaleDateString()}
                          </td>
                          <td className="p-2.5">
                            <span className="px-2 py-0.5 rounded font-bold text-[9px] bg-sand-100 text-brand-900">
                              {o.orderStatus}
                            </span>
                          </td>
                          <td className="p-2.5 text-brand-600">{o.paymentMethod}</td>
                          <td className="p-2.5 text-right font-bold font-mono text-brand-950">
                            Rs. {Number(o.total).toLocaleString()}
                          </td>
                          <td className="p-2.5 text-center">
                            <Link
                              href={`/order-confirmation/${o.orderNumber}`}
                              target="_blank"
                              className="text-gold-700 hover:text-gold-900 font-bold underline text-[11px]"
                            >
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setIsOrderHistoryOpen(false)}
                className="px-5 py-2 bg-brand-900 hover:bg-black text-sand-50 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
