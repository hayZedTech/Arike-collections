"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { getEffectiveUnitPrice } from "@/lib/utils";
import { confirmAction } from "@/lib/swal";

export function CartDrawer() {
  const { formatMoney } = useCurrency();
  const {
    items,
    isOpen,
    subtotal,
    totalItems,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  async function handleClearAll() {
    const confirmed = await confirmAction({
      title: "Clear your shopping cart?",
      text: `This removes all ${totalItems} ${totalItems === 1 ? "item" : "items"} from your cart.`,
      confirmText: "Yes, clear all",
      icon: "warning",
      isDanger: true,
    });
    if (!confirmed) return;

    clearCart();
    toast.success("Shopping cart cleared");
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-white dark:bg-[#081326] border-l border-sky-200 dark:border-slate-800 shadow-2xl flex flex-col"
          >
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-sky-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-sky-50 dark:bg-sky-500/20 text-[#0284C7] dark:text-sky-300 flex items-center justify-center shrink-0">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Your Cart
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {totalItems} {totalItems === 1 ? "item" : "items"} selected
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear All</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={closeCart}
                  className="p-2 rounded-full text-slate-500 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Close cart"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="h-16 w-16 rounded-2xl bg-sky-50 dark:bg-sky-500/20 text-[#0284C7] dark:text-sky-300 flex items-center justify-center mb-4">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Your cart is empty
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-xs">
                    Explore our curated collection and add items here.
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeCart}
                    className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold"
                  >
                    Explore Collection
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-sky-50 dark:divide-slate-800">
                  {items.map((item) => {
                    const effectivePrice = getEffectiveUnitPrice(
                      item,
                      item.quantity
                    );
                    const hasWholesale =
                      item.wholesaleMinQty >= 2 && item.wholesalePrice > 0;
                    const wholesaleApplied =
                      hasWholesale && item.quantity >= item.wholesaleMinQty;

                    return (
                      <li key={item.key} className="py-4 flex gap-4">
                        <div className="relative h-20 w-20 rounded-xl bg-sky-50/50 dark:bg-[#0F1C34] overflow-hidden shrink-0 border border-sky-100 dark:border-slate-700">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.name}
                              fill
                              sizes="80px"
                              className="object-contain p-1"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center text-slate-400">
                              <ShoppingBag className="h-6 w-6" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product/${item.slug}`}
                              onClick={closeCart}
                              className="text-sm font-bold text-slate-900 dark:text-white hover:text-[#0284C7] line-clamp-2"
                            >
                              {item.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          {(item.selectedSize || item.selectedColor) && (
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              {item.selectedSize && (
                                <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-slate-800 text-slate-700 dark:text-slate-100 text-[11px] font-medium">
                                  Size: {item.selectedSize}
                                </span>
                              )}
                              {item.selectedColor && (
                                <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-slate-800 text-slate-700 dark:text-slate-100 text-[11px] font-medium">
                                  Color: {item.selectedColor}
                                </span>
                              )}
                            </div>
                          )}

                          {wholesaleApplied ? (
                            <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                              Bulk rate applied ({formatMoney(effectivePrice)} /{" "}
                              {item.unitLabel || "unit"})
                            </p>
                          ) : hasWholesale ? (
                            <p className="text-[11px] text-[#0284C7] dark:text-sky-300 mt-1">
                              Add {item.wholesaleMinQty - item.quantity} more for{" "}
                              {formatMoney(item.wholesalePrice)} bulk price
                            </p>
                          ) : null}

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-sky-200 dark:border-slate-700 bg-sky-50/70 dark:bg-[#0F1C34]">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.key, item.quantity - 1)
                                }
                                className="p-1.5 text-slate-700 dark:text-slate-200 hover:text-[#0284C7] cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-bold text-slate-900 dark:text-white">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.key, item.quantity + 1)
                                }
                                className="p-1.5 text-slate-700 dark:text-slate-200 hover:text-[#0284C7] cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <p className="text-sm font-extrabold text-[#0284C7] dark:text-sky-300">
                              {formatMoney(effectivePrice * item.quantity)}
                            </p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 sm:p-6 border-t border-sky-100 dark:border-slate-800 bg-sky-50/50 dark:bg-[#060E1D] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Subtotal
                  </span>
                  <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {formatMoney(subtotal)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Promo codes &amp; delivery rates apply at checkout.
                </p>
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] text-white font-bold text-sm shadow-md shadow-sky-500/25 transition-all"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
