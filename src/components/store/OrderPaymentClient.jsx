"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  FileImage,
  Loader2,
  MessageCircle,
  PackageSearch,
  ShoppingBag,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { useCurrency } from "@/context/CurrencyContext";
import {
  buildOrderWhatsAppUrl,
  formatNaira,
  ORDER_STATUS_META,
} from "@/lib/utils";
import { compressImageForUpload } from "@/lib/imageCompression";
import { ImageLightbox } from "@/components/store/ImageLightbox";

export function OrderPaymentClient({ order: initialOrder, settings }) {
  const { formatMoney, isBaseNaira } = useCurrency();
  const [order, setOrder] = useState(initialOrder);
  const [copiedField, setCopiedField] = useState(null);
  const [paymentRef, setPaymentRef] = useState(
    initialOrder.payment_reference || ""
  );
  const [uploadingProof, setUploadingProof] = useState(false);
  const [proofLightbox, setProofLightbox] = useState(false);

  const whatsappUrl = buildOrderWhatsAppUrl(
    order,
    settings.whatsapp_number,
    settings.store_name
  );
  const statusMeta =
    ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending_payment;

  async function copyToClipboard(label, value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      toast.success(`${label} copied!`);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error("Could not copy automatically.");
    }
  }

  async function handleReceiptUpload(e) {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    setUploadingProof(true);
    try {
      let readyFile;
      try {
        readyFile = await compressImageForUpload(rawFile);
      } catch (compErr) {
        toast.error(
          compErr instanceof Error
            ? compErr.message
            : "Receipt exceeds the 4 MB upload limit."
        );
        return;
      }

      const fd = new FormData();
      fd.append("file", readyFile);
      fd.append("order_number", order.order_number);
      if (paymentRef.trim()) {
        fd.append("payment_reference", paymentRef.trim());
      }

      const res = await fetch("/api/orders/proof", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not upload receipt.");
        return;
      }

      setOrder(data.order);
      toast.success(
        "Transfer receipt uploaded! Our team has been notified for verification."
      );
    } catch {
      toast.error("Network error while uploading receipt.");
    } finally {
      setUploadingProof(false);
      e.target.value = "";
    }
  }

  const hasBankDetails = Boolean(
    settings.bank_name && settings.account_name && settings.account_number
  );
  const intlPayLabel = settings.global_config?.intl_payment_label || "";
  const intlPayDetails = settings.global_config?.intl_payment_details || "";
  const hasIntlPayment = Boolean(intlPayDetails.trim());

  return (
    <div className="bg-sky-50/40 dark:bg-[#040B16] py-10 sm:py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="bg-white dark:bg-[#0B172E] rounded-3xl border border-sky-200 dark:border-slate-800 p-6 sm:p-8 text-center shadow-xs">
          <div className="h-16 w-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusMeta.colorClass}`}
          >
            <span className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`} />
            {statusMeta.label}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mt-3">
            Order Received!
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-200 mt-1.5">
            Thank you, <strong>{order.customer_name}</strong>. Complete your
            bank transfer below, then upload your receipt or confirm on
            WhatsApp.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-50 dark:bg-sky-500/20 border border-sky-200 dark:border-sky-500/30">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-100">
                Order Reference:
              </span>
              <span className="text-sm font-bold font-mono text-[#0284C7] dark:text-sky-200">
                {order.order_number}
              </span>
              <button
                type="button"
                onClick={() =>
                  copyToClipboard("Order Reference", order.order_number)
                }
                className="p-1 text-[#0284C7] dark:text-sky-200 cursor-pointer"
                aria-label="Copy order reference"
              >
                {copiedField === "Order Reference" ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <Link
              href={`/track-order?ref=${encodeURIComponent(order.order_number)}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-sky-200 dark:border-slate-700 bg-white dark:bg-[#071124] text-xs font-bold text-[#0284C7] dark:text-sky-300 hover:bg-sky-50"
            >
              <PackageSearch className="h-3.5 w-3.5" />
              <span>Track Order Anytime</span>
            </Link>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white rounded-3xl p-5 sm:p-8 shadow-lg shadow-sky-500/20 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-sky-100">
                  Step 1 — Bank Transfer
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  Transfer Payment Details
                </h2>
              </div>
            </div>
            <div className="sm:text-right bg-white/15 sm:bg-transparent rounded-2xl px-4 py-2.5 sm:p-0">
              <p className="text-xs font-semibold text-white/95">Exact Amount</p>
              <p className="text-xl sm:text-2xl font-extrabold text-white">
                {formatMoney(Number(order.total))}
              </p>
              {!isBaseNaira && (
                <p className="text-[11px] text-sky-100 font-semibold">
                  Official NGN: {formatNaira(Number(order.total))}
                </p>
              )}
            </div>
          </div>

          {hasBankDetails ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="rounded-2xl bg-white/15 border border-white/25 p-4">
                <p className="text-xs font-medium text-white/90">Bank Name</p>
                <p className="text-sm sm:text-base font-bold text-white mt-1">
                  {settings.bank_name}
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 border border-white/25 p-4">
                <p className="text-xs font-medium text-white/90">
                  Account Name
                </p>
                <p className="text-sm sm:text-base font-bold text-white mt-1">
                  {settings.account_name}
                </p>
              </div>
              <div className="rounded-2xl bg-white/20 border border-white/35 p-4 flex items-center justify-between gap-2 min-w-0">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-white/95">
                    Account Number
                  </p>
                  <p className="text-base sm:text-lg font-extrabold tracking-wider text-white mt-0.5 break-all">
                    {settings.account_number}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard("Account Number", settings.account_number)
                  }
                  className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition-colors cursor-pointer"
                  aria-label="Copy account number"
                >
                  {copiedField === "Account Number" ? (
                    <Check className="h-4 w-4 text-emerald-200" />
                  ) : (
                    <Copy className="h-4 w-4 text-white" />
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white/15 border border-white/25 p-4 text-sm text-white">
              Bank account details haven&apos;t been added in Store Settings yet.
              Tap the WhatsApp button below to receive transfer details directly
              from {settings.store_name || "ArikeCollections"}.
            </div>
          )}

          {hasIntlPayment && (
            <div className="rounded-2xl bg-white/15 border border-white/25 p-4 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-sky-100">
                {intlPayLabel || "International / Mobile Money Option"}
              </p>
              <p className="text-xs sm:text-sm text-white whitespace-pre-line leading-relaxed">
                {intlPayDetails}
              </p>
            </div>
          )}

          <div className="pt-2 border-t border-white/25 space-y-3">
            <p className="text-xs sm:text-sm text-white">
              <strong>Step 2 (Option A):</strong> Tap below to send your
              pre-filled order details and receipt on WhatsApp.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-base shadow-lg transition-all"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Confirm Payment on WhatsApp</span>
            </a>
          </div>
        </div>

        {order.status !== "cancelled" && (
          <div className="bg-white dark:bg-[#0B172E] rounded-3xl border border-sky-200 dark:border-slate-800 p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-300">
                  Step 2 (Option B) — Direct Receipt Upload
                </p>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  Upload Your Bank Transfer Screenshot
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  Attach your transfer receipt here so our admin team can verify
                  it straight from your order dashboard.
                </p>
              </div>
              {order.payment_proof_url && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold shrink-0">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Uploaded
                </span>
              )}
            </div>

            {order.payment_proof_url && (
              <div className="rounded-2xl border border-sky-200 dark:border-slate-700 bg-sky-50/50 dark:bg-[#071124] p-4 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setProofLightbox(true)}
                  className="relative h-20 w-20 rounded-xl overflow-hidden border border-sky-200 bg-white shrink-0 cursor-zoom-in"
                >
                  <Image
                    src={order.payment_proof_url}
                    alt="Uploaded transfer receipt"
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <FileImage className="h-4 w-4 text-[#0284C7]" />
                    Receipt received
                  </p>
                  {order.payment_reference && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Sender / Ref: {order.payment_reference}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setProofLightbox(true)}
                    className="mt-1.5 text-xs font-bold text-[#0284C7] hover:underline cursor-pointer"
                  >
                    Preview uploaded image
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-7">
                <input
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="Optional: Sender name or bank session ref"
                  className="w-full px-4 py-2.5 rounded-xl bg-sky-50/50 dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
                />
              </div>

              <label className="sm:col-span-5 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer">
                {uploadingProof ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-4 w-4" />
                    <span>
                      {order.payment_proof_url
                        ? "Replace Receipt"
                        : "Upload Receipt Image"}
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingProof}
                  onChange={handleReceiptUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-[#0B172E] rounded-3xl border border-sky-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Order Summary
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-sky-50/50 dark:bg-[#071124] rounded-2xl p-4 border border-sky-100 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500">Customer</p>
              <p className="font-bold text-slate-900 dark:text-white">
                {order.customer_name}
              </p>
              <p className="text-slate-700 dark:text-slate-200">
                {order.customer_phone}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">
                {order.delivery_method === "pickup"
                  ? "Pickup Details"
                  : "Delivery Address"}
              </p>
              <p className="font-medium text-slate-900 dark:text-white">
                {order.delivery_address}
              </p>
              <p className="text-slate-700 dark:text-slate-200">
                {order.delivery_state}
              </p>
            </div>
          </div>

          <ul className="divide-y divide-sky-50 dark:divide-slate-800">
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
                    {formatMoney(Number(item.unit_price))} × {item.quantity}
                    {item.selected_size ? ` • Size: ${item.selected_size}` : ""}
                    {item.selected_color
                      ? ` • Color: ${item.selected_color}`
                      : ""}
                  </p>
                </div>
                <p className="font-extrabold text-[#0284C7] dark:text-sky-300 shrink-0">
                  {formatMoney(Number(item.line_total))}
                </p>
              </li>
            ))}
          </ul>

          <div className="pt-4 border-t border-sky-100 dark:border-slate-800 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatMoney(Number(order.subtotal))}
              </span>
            </div>

            {Number(order.discount_amount) > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>
                  Promo Discount{order.promo_code ? ` (${order.promo_code})` : ""}
                </span>
                <span className="font-bold">
                  -{formatMoney(Number(order.discount_amount))}
                </span>
              </div>
            )}

            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>
                {order.delivery_method === "pickup"
                  ? "Store Pickup"
                  : "Delivery Fee"}
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {order.delivery_method === "pickup"
                  ? `${formatMoney(0)} (Pickup)`
                  : Number(order.delivery_fee) > 0
                    ? formatMoney(Number(order.delivery_fee))
                    : "Confirmed on WhatsApp"}
              </span>
            </div>

            <div className="pt-3 border-t border-sky-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-base font-bold text-slate-900 dark:text-white">
                Total
              </span>
              <div className="text-right">
                <span className="text-xl font-extrabold text-[#0284C7] dark:text-sky-300">
                  {formatMoney(Number(order.total))}
                </span>
                {!isBaseNaira && (
                  <p className="text-[11px] text-slate-500">
                    Base total: {formatNaira(Number(order.total))}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0284C7] dark:text-sky-300 hover:underline"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>

      {proofLightbox && order.payment_proof_url && (
        <ImageLightbox
          images={[{ url: order.payment_proof_url }]}
          initialIndex={0}
          title={`Receipt — ${order.order_number}`}
          onClose={() => setProofLightbox(false)}
        />
      )}
    </div>
  );
}
