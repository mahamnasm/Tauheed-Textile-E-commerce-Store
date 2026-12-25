"use client";

import React from "react";
import { Printer, X, Download, ShieldCheck, CheckSquare, Truck, Package } from "lucide-react";

interface AdminInvoiceModalProps {
  order: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminInvoiceModal({ order, isOpen, onClose }: AdminInvoiceModalProps) {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const orderDate = order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }) : "Recent";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-brand-950/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6 max-h-[94vh] overflow-y-auto border border-sand-300 print:max-h-none print:shadow-none print:border-none print:p-0 print:m-0">
        
        {/* Screen Controls (Hidden on Print) */}
        <div className="flex items-center justify-between border-b border-sand-200 pb-4 print:hidden">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-gold-50 text-gold-800 border border-gold-200">
              <Printer className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-serif font-bold text-lg text-brand-950">Printable Packing Slip & Invoice</h3>
              <p className="text-xs text-brand-600">Order #{order.orderNumber} • Commercial Manifest for Courier Dispatch</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 bg-brand-950 hover:bg-black text-sand-50 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow transition-all cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-gold-400" />
              <span>Print Document</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-brand-600 hover:bg-sand-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ============================================================ */}
        {/* PRINTABLE INVOICE / PACKING SLIP CONTENT SHEET              */}
        {/* ============================================================ */}
        <div id="printable-invoice" className="p-4 sm:p-6 bg-white border border-sand-300 rounded-2xl space-y-6 text-brand-950 print:border-none print:p-0 font-sans">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-brand-950 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-2xl font-black tracking-tight text-brand-950">TAUHEED TEXTILE</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-gold-100 text-gold-950 border border-gold-300">
                  Haute Couture
                </span>
              </div>
              <p className="text-xs text-brand-600 mt-1">Luxury Pakistani Unstitched & Pret Atelier</p>
              <p className="text-[11px] text-brand-500 font-mono">Factory & Fulfillment Center • Faisalabad / Lahore</p>
              <p className="text-[11px] text-brand-500">NTN: 8942104-6 • Support: +92 321 0000000 • www.tauheedtextile.com</p>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="inline-block px-3 py-1 bg-brand-950 text-sand-50 font-bold text-xs uppercase tracking-widest rounded-md">
                Commercial Invoice
              </span>
              <p className="font-mono text-sm font-bold text-brand-950 mt-1">Invoice: #{order.orderNumber}</p>
              <p className="text-xs text-brand-600">Booking Date: {orderDate}</p>
              <p className="text-xs font-semibold text-gold-800">Payment: {order.paymentMethod}</p>
            </div>
          </div>

          {/* Consignee & Shipping Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-sand-50/70 p-4 rounded-xl border border-sand-200 text-xs">
            <div className="space-y-1">
              <span className="font-bold uppercase tracking-wider text-[10px] text-brand-600">Deliver To (Consignee):</span>
              <h4 className="font-bold text-sm text-brand-950">{order.customerName}</h4>
              <p className="text-brand-800 font-mono font-semibold">{order.guestPhone}</p>
              {order.guestEmail && <p className="text-brand-600 text-[11px]">{order.guestEmail}</p>}
            </div>

            <div className="space-y-1">
              <span className="font-bold uppercase tracking-wider text-[10px] text-brand-600">Delivery Address:</span>
              <p className="text-brand-900 font-medium">{order.address}</p>
              {order.landmark && <p className="text-brand-600 text-[11px]">Landmark: {order.landmark}</p>}
              <p className="text-brand-950 font-bold">{order.city}, {order.province} {order.postalCode ? `(${order.postalCode})` : ""}</p>
              {order.courierName && (
                <p className="text-[11px] font-mono text-gold-800 font-bold mt-1">
                  Courier: {order.courierName} {order.trackingNumber ? `• Tracking: ${order.trackingNumber}` : ""}
                </p>
              )}
            </div>
          </div>

          {/* Itemized Goods Breakdown */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse border border-sand-200">
              <thead className="bg-sand-100 text-brand-900 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-2.5 border border-sand-200 w-10 text-center">#</th>
                  <th className="p-2.5 border border-sand-200">Item Description & Article</th>
                  <th className="p-2.5 border border-sand-200">Variant / Stitching</th>
                  <th className="p-2.5 border border-sand-200 text-center w-16">Qty</th>
                  <th className="p-2.5 border border-sand-200 text-right w-24">Unit (PKR)</th>
                  <th className="p-2.5 border border-sand-200 text-right w-24">Total (PKR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200">
                {(order.items || []).length > 0 ? (
                  order.items.map((item: any, idx: number) => (
                    <tr key={item.id || idx} className="hover:bg-sand-50/50">
                      <td className="p-2.5 border border-sand-200 text-center font-mono">{idx + 1}</td>
                      <td className="p-2.5 border border-sand-200">
                        <p className="font-bold text-brand-950">{item.product?.title || "Luxury Textile Suite"}</p>
                        <p className="text-[10px] text-brand-500 font-mono">Ref ID: {item.productId?.slice(0, 8)}</p>
                      </td>
                      <td className="p-2.5 border border-sand-200 font-medium text-brand-800">
                        {item.variantDetails || "Standard Unstitched 3-Piece"}
                      </td>
                      <td className="p-2.5 border border-sand-200 text-center font-bold font-mono">
                        {item.quantity}
                      </td>
                      <td className="p-2.5 border border-sand-200 text-right font-mono">
                        {Number(item.price).toLocaleString()}
                      </td>
                      <td className="p-2.5 border border-sand-200 text-right font-bold font-mono text-brand-950">
                        {Number(item.total || item.price * item.quantity).toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-brand-500 text-xs">
                      Standard Boutique Parcel ({order.orderNumber})
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Totals & Financial Summary */}
          <div className="flex flex-col sm:flex-row items-start justify-between gap-4 pt-2">
            <div className="w-full sm:w-1/2 p-3 bg-sand-50 border border-sand-200 rounded-xl space-y-2 text-[11px]">
              <span className="font-bold text-brand-900 block uppercase tracking-wider text-[10px]">
                Fulfillment & Quality Verification Checklist
              </span>
              <div className="space-y-1 text-brand-700">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded border border-brand-400 flex items-center justify-center text-[10px] font-bold">✓</span>
                  <span>Fabric yardage & cut pieces verified</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded border border-brand-400 flex items-center justify-center text-[10px] font-bold">✓</span>
                  <span>Embroidery, zari & pearl tassels intact</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded border border-brand-400 flex items-center justify-center text-[10px] font-bold">✓</span>
                  <span>Secure tamper-evident luxury packaging applied</span>
                </div>
              </div>
            </div>

            <div className="w-full sm:w-2/5 space-y-1.5 text-xs text-right">
              <div className="flex justify-between text-brand-600">
                <span>Subtotal:</span>
                <span className="font-mono font-semibold">PKR {Number(order.subtotal || order.total).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-brand-600">
                <span>Courier & Delivery:</span>
                <span className="font-mono font-semibold">{order.shippingFee ? `PKR ${order.shippingFee}` : "FREE"}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Promo Discount:</span>
                  <span className="font-mono">- PKR {Number(order.discount).toLocaleString()}</span>
                </div>
              )}
              <div className="border-t-2 border-brand-950 pt-2 flex justify-between text-base font-bold text-brand-950">
                <span>Grand Total:</span>
                <span className="font-mono font-black text-brand-950">PKR {Number(order.total).toLocaleString()}</span>
              </div>
              <p className="text-[10px] text-brand-500 uppercase tracking-widest pt-1">
                Amount Payable on Delivery: <strong>{order.paymentMethod === "COD" ? `PKR ${Number(order.total).toLocaleString()}` : "PAID (Prepaid)"}</strong>
              </p>
            </div>
          </div>

          {/* Footer Signature */}
          <div className="pt-6 border-t border-sand-200 flex justify-between items-end text-[11px] text-brand-500">
            <div>
              <p>Thank you for choosing Tauheed Textile.</p>
              <p>For exchanges within 7 days, keep invoice and brand tags intact.</p>
            </div>
            <div className="text-center">
              <div className="w-36 border-b border-brand-900 pb-1 font-mono text-[10px] text-brand-800">
                Authorized Dispatch
              </div>
              <span className="text-[9px] uppercase tracking-wider text-brand-400 mt-0.5 block">Warehouse Manager</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
