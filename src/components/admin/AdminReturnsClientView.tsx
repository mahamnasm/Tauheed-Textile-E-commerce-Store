"use client";

import React, { useState } from "react";
import {
  RotateCcw,
  Plus,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Truck,
  AlertCircle,
  ExternalLink,
  Filter,
  Check
} from "lucide-react";
import toast from "react-hot-toast";

interface ReturnItem {
  id: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  reason: string;
  returnType: string;
  status: string;
  refundAmount: number;
  adminNotes?: string | null;
  createdAt: string | Date;
  order?: {
    id: string;
    orderNumber: string;
    total: number;
    orderStatus: string;
    city: string;
  } | null;
}

export default function AdminReturnsClientView({
  initialReturns = [],
}: {
  initialReturns: ReturnItem[];
}) {
  const [returnsList, setReturnsList] = useState<ReturnItem[]>(initialReturns);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Form states
  const [orderNumber, setOrderNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [reason, setReason] = useState("Fabric Defect / Misprint");
  const [returnType, setReturnType] = useState("EXCHANGE");
  const [refundAmount, setRefundAmount] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  const handleCreateReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !customerName.trim() || !reason.trim()) {
      toast.error("Please fill in Order Number, Customer Name, and Reason.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: orderNumber.trim(),
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim() || null,
          reason,
          returnType,
          refundAmount: refundAmount ? parseFloat(refundAmount) : 0,
          adminNotes: adminNotes.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to log return request");
      }

      setReturnsList((prev) => [data.returnRequest, ...prev]);
      toast.success("RMA Return / Exchange claim logged successfully! 🎉");
      setIsModalOpen(false);

      // Reset form
      setOrderNumber("");
      setCustomerName("");
      setCustomerPhone("");
      setCustomerEmail("");
      setReason("Fabric Defect / Misprint");
      setRefundAmount("");
      setAdminNotes("");
    } catch (err: any) {
      toast.error(err.message || "Failed to log return");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/admin/returns", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to update return status");
      }

      setReturnsList((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
      );
      toast.success(`Claim status updated to ${newStatus}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredReturns = returnsList.filter((r) => {
    const matchesSearch =
      !searchQuery ||
      r.orderNumber.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      r.customerName.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      r.customerPhone?.includes(searchQuery.trim());

    const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-sand-300 pb-5">
        <div>
          <span className="text-xs font-bold tracking-widest uppercase text-gold-700 bg-gold-50 border border-gold-200 px-2.5 py-0.5 rounded-md inline-flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5 text-gold-600" />
            Client Care &amp; RMA Operations
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-brand-950 mt-1">
            Returns, Exchanges &amp; Reverse Pickups
          </h1>
          <p className="text-xs text-brand-600 mt-1">
            Manage 7-day client satisfaction claims, fabric defect investigations, and courier return waybills.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 bg-brand-900 hover:bg-black text-sand-50 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 text-gold-400" />
          <span>Log Return Claim</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-sand-200 p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-brand-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order #, Customer name or phone..."
            className="w-full pl-10 pr-4 py-2 bg-sand-50 border border-sand-300 rounded-xl text-xs text-brand-950 placeholder-brand-400 focus:outline-none focus:border-gold-600"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-brand-600 font-semibold flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Status:
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-2 border border-sand-300 rounded-xl bg-sand-50 text-xs font-bold text-brand-950"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Approval</option>
            <option value="APPROVED">Approved</option>
            <option value="REVERSE_PICKUP_SCHEDULED">Pickup Scheduled</option>
            <option value="RECEIVED">Parcel Received</option>
            <option value="COMPLETED">Completed</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-sand-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-sand-50 text-brand-800 uppercase text-[10px] font-bold">
              <tr>
                <th className="p-3">Order #</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Claim Type</th>
                <th className="p-3">Reason / Defect</th>
                <th className="p-3">Refund (PKR)</th>
                <th className="p-3">Status</th>
                <th className="p-3">Logged Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              {filteredReturns.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sand-400 text-xs">
                    No return claims found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredReturns.map((r) => (
                  <tr key={r.id} className="hover:bg-sand-50/60 transition-colors">
                    <td className="p-3 font-bold font-mono text-brand-950">
                      {r.orderNumber}
                    </td>
                    <td className="p-3">
                      <p className="font-bold text-brand-900">{r.customerName}</p>
                      <p className="text-[11px] font-mono text-brand-500">{r.customerPhone}</p>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-sand-100 text-brand-800">
                        {r.returnType}
                      </span>
                    </td>
                    <td className="p-3 text-brand-700 max-w-xs truncate">
                      <p className="font-medium">{r.reason}</p>
                      {r.adminNotes && <p className="text-[10px] text-brand-400 italic">Note: {r.adminNotes}</p>}
                    </td>
                    <td className="p-3 font-mono font-bold text-brand-950">
                      Rs. {Number(r.refundAmount || 0).toLocaleString()}
                    </td>
                    <td className="p-3">
                      <select
                        value={r.status}
                        disabled={updatingId === r.id}
                        onChange={(e) => handleUpdateStatus(r.id, e.target.value)}
                        className="p-1 border border-sand-300 rounded-lg bg-sand-50 text-xs font-bold text-brand-950 focus:outline-none"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="APPROVED">APPROVED</option>
                        <option value="REVERSE_PICKUP_SCHEDULED">PICKUP SCHEDULED</option>
                        <option value="RECEIVED">PARCEL RECEIVED</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    </td>
                    <td className="p-3 text-brand-500 font-mono text-[11px]">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Return Claim Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-brand-950/70 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 sm:p-8 space-y-5 border border-sand-200 max-h-[92vh] overflow-y-auto">
            <div className="border-b border-sand-200 pb-3 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-gold-700 uppercase tracking-widest">RMA Service Portal</span>
                <h3 className="font-serif font-bold text-xl text-brand-950">Log Return / Exchange Request</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-full text-brand-600 hover:bg-sand-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateReturn} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-brand-900 mb-1">Order # *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TT-2026-001"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    className="w-full p-2.5 border border-sand-300 rounded-xl bg-sand-50 font-mono text-brand-950"
                  />
                </div>

                <div>
                  <label className="block font-bold text-brand-900 mb-1">Claim Type</label>
                  <select
                    value={returnType}
                    onChange={(e) => setReturnType(e.target.value)}
                    className="w-full p-2.5 border border-sand-300 rounded-xl bg-sand-50 font-bold text-brand-950"
                  >
                    <option value="EXCHANGE">Fabric Size / Color Exchange</option>
                    <option value="REFUND">Full / Partial Money Refund</option>
                    <option value="REPAIR">Alteration / Stitching Correction</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-brand-900 mb-1">Customer Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ayesha Khan"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full p-2.5 border border-sand-300 rounded-xl bg-sand-50 text-brand-950 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-brand-900 mb-1">Mobile Contact Phone</label>
                  <input
                    type="text"
                    placeholder="03001234567"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full p-2.5 border border-sand-300 rounded-xl bg-sand-50 font-mono text-brand-950"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-brand-900 mb-1">Return Reason / Investigation Findings *</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full p-2.5 border border-sand-300 rounded-xl bg-sand-50 text-brand-950 font-medium mb-2"
                >
                  <option value="Fabric Defect / Misprint">Fabric Defect / Misprint</option>
                  <option value="Wrong Color / Article Shipped">Wrong Color / Article Shipped</option>
                  <option value="Missing Dupatta / Trouser Piece">Missing Dupatta / Trouser Piece</option>
                  <option value="Stitching Size Not Fitting">Stitching Size Not Fitting</option>
                  <option value="Client Change of Mind">Client Change of Mind</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-brand-900 mb-1">Refund Amount (PKR, if applicable)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(e.target.value)}
                    className="w-full p-2.5 border border-sand-300 rounded-xl bg-sand-50 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-brand-900 mb-1">Customer Email (Optional)</label>
                  <input
                    type="email"
                    placeholder="client@gmail.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full p-2.5 border border-sand-300 rounded-xl bg-sand-50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-brand-900 mb-1">Staff Investigation Notes</label>
                <textarea
                  rows={2}
                  placeholder="Record verification notes, courier reverse pickup details, or customer conversation summary..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full p-2.5 border border-sand-300 rounded-xl bg-sand-50 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-sand-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-sand-300 rounded-xl font-bold text-brand-800 hover:bg-sand-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-brand-900 hover:bg-black text-white rounded-xl font-bold uppercase tracking-wider flex items-center gap-1.5 shadow cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? "Logging Claim..." : "Confirm & Log RMA"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
