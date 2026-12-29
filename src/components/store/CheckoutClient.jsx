"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  Loader2,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import {
  computeDeliveryFee,
  formatNaira,
  NIGERIAN_STATES,
} from "@/lib/utils";

export function CheckoutClient({ settings, deliveryZones = [] }) {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("delivery");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryState, setDeliveryState] = useState("Lagos");
  const [notes, setNotes] = useState("");

  // Promo state
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [validatingPromo, setValidatingPromo] = useState(false);

  const [submitting, setSubmitting] = useState(false);

  const zoneMap = useMemo(
    () => new Map(deliveryZones.map((z) => [z.state, z])),
    [deliveryZones]
  );

  const stateOptions = useMemo(() => {
    if (deliveryZones.length > 0) {
      return deliveryZones.map((z) => z.state);
    }
    return NIGERIAN_STATES;
  }, [deliveryZones]);

  const activeZone = zoneMap.get(deliveryState) || null;
  const discountAmount = appliedPromo ? appliedPromo.discount_amount : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);

  const { fee: deliveryFee, isFreeByThreshold } = useMemo(
    () =>
      computeDeliveryFee({
        deliveryMethod,
        zone: activeZone,
        settings,
        subtotal: discountedSubtotal,
      }),
    [deliveryMethod, activeZone, settings, discountedSubtotal]
  );

  const total = Math.max(0, discountedSubtotal + deliveryFee);

  async function handleApplyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      toast.error("Please enter a promo code.");
      return;
    }

    setValidatingPromo(true);
    try {
      const res = await fetch("/api/promos/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Invalid promo code.");
        return;
      }

      setAppliedPromo({
        ...data.promo,
        discount_amount: data.discount_amount,
      });
      toast.success(`Promo ${data.promo.code} applied!`);
    } catch {
      toast.error("Could not verify promo code.");
    } finally {
      setValidatingPromo(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Your shopping bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail || null,
          delivery_method: deliveryMethod,
          delivery_address:
            deliveryMethod === "pickup" ? "Store Pickup" : deliveryAddress,
          delivery_state:
            deliveryMethod === "pickup" ? "Store Pickup" : deliveryState,
          notes: notes || null,
          promo_code: appliedPromo?.code || null,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selectedSize: item.selectedSize,
            selectedColor: item.selectedColor,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not place order. Please try again.");
        return;
      }

      clearCart();
      toast.success("Order placed! View transfer details on the next page.");
      router.push(`/order/${data.order.order_number}`);
    } catch {
      toast.error("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="h-16 w-16 rounded-2xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="font-display text-3xl font-bold text-[#0A2540] dark:text-white">
          Your shopping bag is empty
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
          Add curated pieces to your bag before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] text-white text-sm font-semibold"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  const inputClass =
    "w-full px-4 py-3 rounded-xl bg-white dark:bg-[#071124] border border-blue-100 dark:border-slate-700 text-[#0A2540] dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#0F4C81]";

  return (
    <div className="bg-[#F8FBFF] dark:bg-[#050C1A] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-200 hover:text-[#0F4C81] mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Continue Shopping</span>
        </Link>

        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0A2540] dark:text-white mb-8">
          Checkout
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white dark:bg-[#0B172E] rounded-3xl border border-blue-100 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6"
          >
            {settings.pickup_enabled && (
              <div className="space-y-2">
                <label className="block text-sm font-bold text-[#0A2540] dark:text-white">
                  Fulfillment Option
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("delivery")}
                    className={`flex items-center gap-2.5 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      deliveryMethod === "delivery"
                        ? "border-[#0F4C81] bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-200"
                        : "border-blue-100 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <Truck className="h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-xs sm:text-sm font-bold">
                        Doorstep Delivery
                      </p>
                      <p className="text-[11px] opacity-80">Nationwide</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("pickup")}
                    className={`flex items-center gap-2.5 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      deliveryMethod === "pickup"
                        ? "border-[#0F4C81] bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-200"
                        : "border-blue-100 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <Store className="h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-xs sm:text-sm font-bold">
                        Store Pickup
                      </p>
                      <p className="text-[11px] opacity-80">₦0 Fee</p>
                    </div>
                  </button>
                </div>

                {deliveryMethod === "pickup" &&
                  (settings.pickup_instructions || settings.store_address) && (
                    <p className="text-xs text-[#0F4C81] dark:text-sky-200 bg-[#F0F6FF] dark:bg-[#1D4ED8]/15 px-3.5 py-2.5 rounded-xl border border-blue-100 dark:border-sky-500/30">
                      <strong>Pickup Point:</strong>{" "}
                      {settings.pickup_instructions || settings.store_address}
                    </p>
                  )}
              </div>
            )}

            <div>
              <h2 className="text-lg font-bold text-[#0A2540] dark:text-white">
                Customer &amp; Delivery Details
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Enter your details so we can confirm your transfer and dispatch
                promptly.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Amina Bello"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 09015151503"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              {deliveryMethod === "delivery" && (
                <>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                      Delivery Address *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="House number, street name, bus stop / landmark"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                      State *
                    </label>
                    <select
                      value={deliveryState}
                      onChange={(e) => setDeliveryState(e.target.value)}
                      className={inputClass}
                    >
                      {stateOptions.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                    {activeZone?.estimated_days && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        Est. transit: {activeZone.estimated_days}
                      </p>
                    )}
                  </div>
                </>
              )}

              <div className={deliveryMethod === "pickup" ? "sm:col-span-2" : ""}>
                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100 mb-1.5">
                  Order Note (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred delivery window, instructions..."
                  className={inputClass}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/15 border border-blue-200/80 dark:border-sky-500/30 p-4 flex items-start gap-3.5">
              <div className="h-10 w-10 rounded-xl bg-[#0F4C81] dark:bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0F4C81] dark:text-sky-200">
                  Payment: Bank Transfer (Receipt Upload or WhatsApp)
                </h3>
                <p className="text-xs text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                  After placing your order, you&apos;ll see our verified bank
                  details and can either upload your receipt screenshot directly
                  or confirm on WhatsApp.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] disabled:opacity-60 text-white font-bold text-base shadow-lg shadow-blue-900/15 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Creating Order...</span>
                </>
              ) : (
                <span>Place Order &amp; View Bank Details</span>
              )}
            </button>
          </form>

          {/* Order Summary + Promo Code */}
          <div className="lg:col-span-5 bg-white dark:bg-[#0B172E] rounded-3xl border border-blue-100 dark:border-slate-800 p-6 sm:p-7 shadow-xs space-y-5">
            <h2 className="text-lg font-bold text-[#0A2540] dark:text-white">
              Order Summary
            </h2>

            <ul className="divide-y divide-blue-50 dark:divide-slate-800 max-h-80 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.key} className="py-3.5 flex gap-3.5">
                  <div className="relative h-16 w-16 rounded-xl bg-[#F4F8FF] dark:bg-[#071124] overflow-hidden shrink-0 border border-blue-100 dark:border-slate-700">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-contain p-1"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-300">
                        <ShoppingBag className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#0A2540] dark:text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Qty: {item.quantity}
                      {item.selectedSize ? ` • Size: ${item.selectedSize}` : ""}
                      {item.selectedColor
                        ? ` • Color: ${item.selectedColor}`
                        : ""}
                    </p>
                    <p className="text-sm font-bold text-[#0F4C81] dark:text-sky-300 mt-1">
                      {formatNaira(item.price * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {/* Promo Code Input */}
            <div className="pt-3 border-t border-blue-50 dark:border-slate-800 space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                Promo / Discount Code
              </label>
              {appliedPromo ? (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-200">
                    <Check className="h-4 w-4" />
                    <span>
                      {appliedPromo.code} (-{formatNaira(discountAmount)})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedPromo(null);
                      setPromoInput("");
                    }}
                    className="p-1 text-emerald-700 dark:text-emerald-200 hover:text-rose-600 cursor-pointer"
                    aria-label="Remove promo code"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) =>
                        setPromoInput(e.target.value.toUpperCase())
                      }
                      placeholder="Enter code"
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#F8FBFF] dark:bg-[#071124] border border-blue-100 dark:border-slate-700 text-xs sm:text-sm font-mono uppercase text-[#0A2540] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={validatingPromo || !promoInput.trim()}
                    onClick={handleApplyPromo}
                    className="px-4 py-2 rounded-xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/25 hover:bg-[#0F4C81] text-[#0F4C81] dark:text-sky-200 hover:text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {validatingPromo ? "..." : "Apply"}
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-blue-50 dark:border-slate-800 pt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600 dark:text-slate-200">
                <span>Subtotal</span>
                <span className="font-semibold text-[#0A2540] dark:text-white">
                  {formatNaira(subtotal)}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Promo Discount</span>
                  <span className="font-bold">
                    -{formatNaira(discountAmount)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-slate-600 dark:text-slate-200">
                <span>
                  {deliveryMethod === "pickup"
                    ? "Store Pickup"
                    : `Delivery (${deliveryState})`}
                </span>
                <span className="font-semibold text-[#0A2540] dark:text-white">
                  {deliveryMethod === "pickup" ? (
                    "₦0"
                  ) : isFreeByThreshold ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      Free (Threshold Met)
                    </span>
                  ) : deliveryFee > 0 ? (
                    formatNaira(deliveryFee)
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-300">
                      Confirmed on WhatsApp
                    </span>
                  )}
                </span>
              </div>

              <div className="flex justify-between items-baseline pt-3 border-t border-blue-100 dark:border-slate-800">
                <span className="text-base font-bold text-[#0A2540] dark:text-white">
                  Total to Transfer
                </span>
                <span className="text-2xl font-extrabold text-[#0F4C81] dark:text-sky-300">
                  {formatNaira(total)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 pt-2">
              <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
              <span>
                Upload your transfer receipt or confirm via WhatsApp right after
                checkout.
              </span>
              <MessageCircle className="h-4 w-4 text-emerald-500 shrink-0 ml-auto" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
