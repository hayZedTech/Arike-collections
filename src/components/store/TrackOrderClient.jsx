"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  MessageCircle,
  PackageSearch,
  Search,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useCurrency } from "@/context/CurrencyContext";
import {
  buildOrderWhatsAppUrl,
  ORDER_STATUS_META,
  ORDER_TIMELINE_STEPS,
} from "@/lib/utils";

export function TrackOrderClient({ settings, initialOrderRef = "" }) {
  const { formatMoney } = useCurrency();
  const [orderNumber, setOrderNumber] = useState(initialOrderRef);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);

  async function handleLookup(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_number: orderNumber.trim().toUpperCase(),
          phone: phone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        toast.error(data.error || "Order not found.");
        return;
      }
      setOrder(data.order);
    } catch {
      toast.error("Network error while looking up your order.");
    } finally {
      setLoading(false);
    }
  }

  const currentStepIdx = order
    ? ORDER_TIMELINE_STEPS.findIndex((s) => s.key === order.status)
    : -1;

  const statusMeta = order
    ? ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending_payment
    : null;

  return (
    <div className="bg-white dark:bg-[#040B16] min-h-[75vh] py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-sky-50 dark:bg-[#0284C7]/20 text-[#0284C7] dark:text-sky-300 border border-sky-200 dark:border-sky-500/30 text-xs font-bold uppercase tracking-wider">
            <PackageSearch className="h-3.5 w-3.5" />
            Live Order Tracker
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white">
            Track Your Order
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Enter your Order Reference (e.g. <span className="font-mono font-semibold text-[#0284C7] dark:text-sky-300">AC-123456</span>) and the phone number used at checkout.
          </p>
        </div>

        {/* Lookup Form */}
        <form
          onSubmit={handleLookup}
          className="bg-white dark:bg-[#0B172E] rounded-3xl border border-sky-200/80 dark:border-slate-800 p-5 sm:p-7 shadow-sm shadow-sky-500/5 grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end"
        >
          <div className="sm:col-span-5">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              Order Reference *
            </label>
            <input
              type="text"
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="e.g. AC-123456"
              className="w-full px-4 py-3 rounded-xl bg-sky-50/40 dark:bg-[#071124] border border-sky-200 dark:border-slate-700 font-mono text-sm uppercase text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 09015151503"
              className="w-full px-4 py-3 rounded-xl bg-sky-50/40 dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-sky-500/20 transition-all cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              <span>Track Order</span>
            </button>
          </div>
        </form>

        {/* Order Result */}
        {order && (
          <div className="bg-white dark:bg-[#0B172E] rounded-3xl border border-sky-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm shadow-sky-500/5 space-y-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-sky-100 dark:border-slate-800">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Order Reference
                </p>
                <h2 className="text-2xl font-extrabold font-mono text-[#0284C7] dark:text-sky-300">
                  {order.order_number}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Placed on{" "}
                  {new Date(order.created_at).toLocaleDateString("en-NG", {
                    dateStyle: "medium",
                  })}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border ${statusMeta.colorClass}`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`}
                  />
                  {statusMeta.label}
                </span>

                {order.status === "pending_payment" && (
                  <Link
                    href={`/order/${order.order_number}`}
                    className="px-4 py-1.5 rounded-full bg-[#0284C7] text-white text-xs font-bold hover:bg-[#0369A1] transition-colors"
                  >
                    Upload Receipt / Pay
                  </Link>
                )}
              </div>
            </div>

            {/* 5-Step Progress Timeline */}
            {order.status === "cancelled" ? (
              <div className="rounded-2xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 p-5 flex items-center gap-3.5 text-rose-800 dark:text-rose-200">
                <XCircle className="h-6 w-6 shrink-0" />
                <div>
                  <p className="font-bold text-sm">Order Cancelled</p>
                  <p className="text-xs mt-0.5">
                    This order has been cancelled. Message us on WhatsApp if you
                    need assistance.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {ORDER_TIMELINE_STEPS.map((step, idx) => {
                  const completed = idx <= currentStepIdx;
                  const active = idx === currentStepIdx;
                  return (
                    <div
                      key={step.key}
                      className={`rounded-2xl p-3.5 border transition-all ${
                        active
                          ? "border-[#0284C7] bg-sky-50 dark:bg-[#0284C7]/20 dark:border-sky-400"
                          : completed
                            ? "border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-500/10"
                            : "border-sky-100 dark:border-slate-800 bg-slate-50/60 dark:bg-[#071124] opacity-60"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          Step {idx + 1}
                        </span>
                        {completed && (
                          <CheckCircle2
                            className={`h-4 w-4 ${
                              active
                                ? "text-[#0284C7] dark:text-sky-300"
                                : "text-emerald-600 dark:text-emerald-400"
                            }`}
                          />
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        {step.label}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {step.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Items & Total */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Items in Order
              </h3>
              <ul className="divide-y divide-sky-100 dark:divide-slate-800 rounded-2xl border border-sky-100 dark:border-slate-800 px-4">
                {(order.items || []).map((item) => (
                  <li
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {item.product_name}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Qty: {item.quantity}
                        {item.selected_size
                          ? ` • Size: ${item.selected_size}`
                          : ""}
                        {item.selected_color
                          ? ` • Color: ${item.selected_color}`
                          : ""}
                      </p>
                    </div>
                    <p className="font-bold text-[#0284C7] dark:text-sky-300">
                      {formatMoney(Number(item.line_total))}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Total Amount
                  </span>
                  <p className="text-xl font-extrabold text-[#0284C7] dark:text-sky-300">
                    {formatMoney(Number(order.total))}
                  </p>
                </div>

                <a
                  href={buildOrderWhatsAppUrl(
                    order,
                    settings.whatsapp_number,
                    settings.store_name
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-bold transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat About This Order</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
