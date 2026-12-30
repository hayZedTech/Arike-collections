"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  Boxes,
  Check,
  ChevronRight,
  Clock,
  Globe2,
  Heart,
  Loader2,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useWishlist } from "@/context/WishlistContext";
import {
  buildProductInquiryWhatsAppUrl,
  getColorSwatch,
  getEffectiveUnitPrice,
} from "@/lib/utils";
import { ImageLightbox } from "@/components/store/ImageLightbox";
import { ProductCard } from "@/components/store/ProductCard";

export function ProductDetailClient({
  product,
  settings,
  initialReviews = [],
  relatedProducts = [],
}) {
  const { items: cartItems, addItem, updateQuantity, openCart } = useCart();
  const { formatMoney } = useCurrency();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const images = product.images || [];
  const sizes = product.sizes || [];
  const colors = product.colors || [];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    sizes.length > 0 ? sizes[0] : null
  );
  const [selectedColor, setSelectedColor] = useState(
    colors.length > 0 ? colors[0] : null
  );
  const [quantity, setQuantity] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [reviews, setReviews] = useState(initialReviews);
  const [reviewName, setReviewName] = useState("");
  const [reviewOrderNum, setReviewOrderNum] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const outOfStock = product.stock <= 0;
  const liked = isWishlisted(product.id);
  const activeImage = images[activeImageIdx]?.url ?? null;
  const hasDiscount =
    product.compare_at_price && product.compare_at_price > product.price;
  const marketMeta = product.market_meta || {};
  const isPreOrder = marketMeta.sourcing === "china_preorder";
  const hasWholesale =
    marketMeta.wholesale_min_qty >= 2 && Number(marketMeta.wholesale_price) > 0;
  const unitLabel = marketMeta.unit_label || "Piece";

  const variantKey = `${product.id}::${selectedSize ?? ""}::${selectedColor ?? ""}`;
  const inCartQty =
    cartItems.find((i) => i.key === variantKey)?.quantity || 0;
  const isInCart = inCartQty > 0;
  const activeQty = isInCart ? inCartQty : quantity;
  const effectiveUnitPrice = getEffectiveUnitPrice(product, activeQty);

  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) /
          reviews.length
        ).toFixed(1)
      : null;

  function handleAddToCart() {
    if (outOfStock) return;
    if (isInCart) {
      openCart();
      return;
    }
    if (sizes.length > 0 && !selectedSize) {
      toast.error("Please select a size.");
      return;
    }
    if (colors.length > 0 && !selectedColor) {
      toast.error("Please select a color.");
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      wholesaleMinQty: marketMeta.wholesale_min_qty || null,
      wholesalePrice: marketMeta.wholesale_price || null,
      unitLabel,
      image: images[0]?.url ?? null,
      selectedSize,
      selectedColor,
      quantity,
      maxStock: product.stock,
    });
  }

  async function handleShare() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} (${formatMoney(Number(product.price))}) on ${settings.store_name || "ArikeCollections"}`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Product link copied to share!");
      }
    } catch {
      // Dismissed
    }
  }

  async function handleSubmitReview(e) {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: product.id,
          reviewer_name: reviewName,
          order_number: reviewOrderNum || null,
          rating: reviewRating,
          title: reviewTitle || null,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not submit review.");
        return;
      }
      setReviews((prev) => [data.review, ...prev]);
      setReviewName("");
      setReviewOrderNum("");
      setReviewRating(5);
      setReviewTitle("");
      setReviewComment("");
      toast.success("Thank you for your review!");
    } catch {
      toast.error("Network error submitting review.");
    } finally {
      setSubmittingReview(false);
    }
  }

  const inquiryUrl = buildProductInquiryWhatsAppUrl(
    product.name,
    Number(product.price),
    settings.whatsapp_number,
    selectedSize,
    selectedColor,
    settings.store_name
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      <div>
        <nav className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-8 flex-wrap">
          <Link href="/" className="hover:text-[#0284C7] dark:hover:text-sky-300">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            href="/shop"
            className="hover:text-[#0284C7] dark:hover:text-sky-300"
          >
            Shop
          </Link>
          {product.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={`/shop?category=${product.category.slug}`}
                className="hover:text-[#0284C7] dark:hover:text-sky-300"
              >
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-slate-900 dark:text-white truncate max-w-xs">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-6 space-y-4">
            <div
              onClick={() => activeImage && setLightboxOpen(true)}
              className={`relative aspect-square rounded-3xl overflow-hidden bg-white dark:bg-[#0B172E] border-2 border-sky-100 dark:border-slate-800 ${
                activeImage ? "cursor-zoom-in group" : ""
              }`}
            >
              {activeImage ? (
                <>
                  <Image
                    src={activeImage}
                    alt={product.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-contain p-4"
                  />
                  <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold shadow-sm">
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>Tap to Zoom</span>
                  </span>
                </>
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center text-slate-400">
                  <ShoppingBag className="h-16 w-16 mb-2" />
                  <span className="text-sm">No product image available</span>
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img.public_id || img.url}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative aspect-square rounded-2xl overflow-hidden border-2 bg-white dark:bg-[#0B172E] transition-all cursor-pointer ${
                      idx === activeImageIdx
                        ? "border-[#0284C7] ring-2 ring-[#0EA5E9]/30"
                        : "border-sky-100 dark:border-slate-700 hover:border-sky-300"
                    }`}
                  >
                    <Image
                      src={img.url}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      fill
                      sizes="120px"
                      className="object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
              <div className="flex items-center gap-2">
                {product.category && (
                  <Link
                    href={`/shop?category=${product.category.slug}`}
                    className="inline-flex items-center px-3 py-1 rounded-full bg-sky-50 dark:bg-sky-500/20 text-[#0284C7] dark:text-sky-300 border border-sky-200 dark:border-sky-500/30 text-xs font-bold uppercase tracking-wider"
                  >
                    {product.category.name}
                  </Link>
                )}

                {avgRating && (
                  <a
                    href="#reviews"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold"
                  >
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span>{avgRating}</span>
                    <span>({reviews.length})</span>
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const added = toggleWishlist(product);
                    toast.success(
                      added
                        ? `Saved "${product.name}" to wishlist`
                        : "Removed from wishlist"
                    );
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                    liked
                      ? "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-200"
                      : "border-sky-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-rose-500"
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${liked ? "fill-current" : ""}`} />
                  <span>{liked ? "Saved" : "Wishlist"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-sky-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#0284C7] text-xs font-semibold cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
              </div>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-[#0284C7] dark:text-sky-300">
                  {formatMoney(effectiveUnitPrice)}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
                  / {unitLabel}
                </span>
              </div>
              {hasDiscount && (
                <span className="text-lg text-slate-400 line-through">
                  {formatMoney(Number(product.compare_at_price))}
                </span>
              )}
              <span
                className={`ml-auto px-3 py-1 rounded-full text-xs font-bold ${
                  outOfStock
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : product.stock <= 3
                      ? "bg-amber-50 text-amber-700 border border-amber-200"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                {outOfStock
                  ? "Out of Stock"
                  : product.stock <= 3
                    ? `Only ${product.stock} left!`
                    : `${product.stock} in stock`}
              </span>
            </div>

            <div className="mt-3.5 flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                  isPreOrder
                    ? "bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200 border-indigo-200 dark:border-indigo-500/30"
                    : "bg-sky-50 dark:bg-sky-500/15 text-[#0284C7] dark:text-sky-300 border-sky-200 dark:border-sky-500/30"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>
                  {isPreOrder
                    ? `Direct Pre-Order${marketMeta.lead_time ? ` • ${marketMeta.lead_time}` : " (7–14 Days)"}`
                    : `Ready Stock${marketMeta.lead_time ? ` • ${marketMeta.lead_time}` : " — Ships Fast"}`}
                </span>
              </span>
            </div>

            {hasWholesale && (
              <div className="mt-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Boxes className="h-5 w-5 text-emerald-600 dark:text-emerald-300 shrink-0" />
                  <div className="text-xs">
                    <p className="font-bold text-emerald-900 dark:text-emerald-200">
                      Wholesale / Bulk Pricing Available
                    </p>
                    <p className="text-emerald-700 dark:text-emerald-300">
                      Order {marketMeta.wholesale_min_qty}+ {unitLabel}s to pay{" "}
                      <strong>{formatMoney(Number(marketMeta.wholesale_price))}</strong>{" "}
                      each instead of {formatMoney(Number(product.price))}
                    </p>
                  </div>
                </div>
                {activeQty >= marketMeta.wholesale_min_qty && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold shrink-0">
                    Active!
                  </span>
                )}
              </div>
            )}

            {product.description && (
              <div className="mt-6 text-slate-700 dark:text-slate-200 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {product.description}
              </div>
            )}

            <div className="my-6 border-t border-sky-100 dark:border-slate-800" />

            {sizes.length > 0 && (
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Select Size
                  </span>
                  {selectedSize && (
                    <span className="text-xs font-bold text-[#0284C7] dark:text-sky-300">
                      {selectedSize}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-12 px-4 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                          active
                            ? "bg-[#0284C7] text-white border-[#0284C7] shadow-sm shadow-sky-500/20"
                            : "bg-white dark:bg-[#0B172E] text-slate-800 dark:text-slate-100 border-sky-200 dark:border-slate-700 hover:border-[#0284C7]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {colors.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Select Color
                  </span>
                  {selectedColor && (
                    <span className="text-xs font-bold text-[#0284C7] dark:text-sky-300">
                      {selectedColor}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => {
                    const active = selectedColor === color;
                    const swatch = getColorSwatch(color);
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                          active
                            ? "bg-[#0284C7] text-white border-[#0284C7] shadow-sm shadow-sky-500/20"
                            : "bg-white dark:bg-[#0B172E] text-slate-800 dark:text-slate-100 border-sky-200 dark:border-slate-700 hover:border-[#0284C7]"
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-black/15 shrink-0"
                          style={{ background: swatch }}
                        />
                        <span>{color}</span>
                        {active && <Check className="h-3.5 w-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 mt-2">
              <div className="inline-flex items-center justify-between rounded-full border border-sky-200 dark:border-slate-700 bg-sky-50/70 dark:bg-[#0B172E] px-2 py-1.5 sm:w-36">
                <button
                  type="button"
                  disabled={isInCart ? outOfStock : quantity <= 1 || outOfStock}
                  onClick={() => {
                    if (isInCart) {
                      updateQuantity(variantKey, inCartQty - 1);
                    } else {
                      setQuantity((q) => Math.max(1, q - 1));
                    }
                  }}
                  className="p-2 text-slate-700 dark:text-slate-200 hover:text-[#0284C7] disabled:opacity-40 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {isInCart ? inCartQty : quantity}
                </span>
                <button
                  type="button"
                  disabled={
                    outOfStock ||
                    (isInCart
                      ? inCartQty >= product.stock
                      : quantity >= product.stock)
                  }
                  onClick={() => {
                    if (isInCart) {
                      updateQuantity(variantKey, inCartQty + 1);
                    } else {
                      setQuantity((q) => Math.min(product.stock, q + 1));
                    }
                  }}
                  className="p-2 text-slate-700 dark:text-slate-200 hover:text-[#0284C7] disabled:opacity-40 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToCart}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white font-bold text-sm sm:text-base shadow-lg transition-all cursor-pointer disabled:cursor-not-allowed ${
                  isInCart
                    ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20"
                    : "bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] shadow-sky-500/25"
                }`}
              >
                {isInCart ? (
                  <>
                    <Check className="h-5 w-5 stroke-[2.5]" />
                    <span>View Cart ({inCartQty})</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-5 w-5" />
                    <span>{outOfStock ? "Out of Stock" : "Add to Cart"}</span>
                  </>
                )}
              </button>
            </div>

            <a
              href={inquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-sm transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Ask About This Piece on WhatsApp</span>
            </a>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 pt-6 border-t border-sky-100 dark:border-slate-800">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-sky-50/70 dark:bg-[#0B172E] border border-sky-100 dark:border-slate-800">
                <Globe2 className="h-5 w-5 text-[#0284C7] dark:text-sky-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Nigeria &amp; Global Trade
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Delivered across Nigeria &amp; international buyers
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-sky-50/70 dark:bg-[#0B172E] border border-sky-100 dark:border-slate-800">
                <ShieldCheck className="h-5 w-5 text-[#0284C7] dark:text-sky-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    Flexible Payment Options
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    Direct bank transfer, receipt upload &amp; WhatsApp support
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section
        id="reviews"
        className="pt-10 border-t border-sky-100 dark:border-slate-800"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#0284C7] dark:text-sky-300 mb-1">
                Verified Customer Feedback
              </p>
              <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                Customer Reviews{" "}
                {reviews.length > 0 ? `(${reviews.length})` : ""}
              </h2>
            </div>

            {reviews.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-sky-200 dark:border-slate-700 bg-sky-50/40 dark:bg-[#0B172E] p-8 text-center">
                <Star className="h-9 w-9 text-[#0EA5E9]/60 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  No reviews yet for this item
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  Be the first customer to review this piece using the form.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-white dark:bg-[#0B172E] p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {rev.reviewer_name}
                        </span>
                        {rev.is_verified_purchase && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                            <BadgeCheck className="h-3 w-3" />
                            Verified Buyer
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-500">
                        {new Date(rev.created_at).toLocaleDateString("en-NG", {
                          dateStyle: "medium",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= rev.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-300 dark:text-slate-600"
                          }`}
                        />
                      ))}
                    </div>

                    {rev.title && (
                      <p className="font-bold text-sm text-slate-900 dark:text-white">
                        {rev.title}
                      </p>
                    )}
                    <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmitReview}
            className="lg:col-span-5 rounded-3xl border border-sky-200 dark:border-slate-800 bg-sky-50/50 dark:bg-[#0B172E] p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Leave a Review
            </h3>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                Your Rating *
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1 cursor-pointer"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-6 w-6 transition-colors ${
                        star <= reviewRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300 dark:text-slate-600"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="e.g. Tunde A."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Order Ref (Optional)
                </label>
                <input
                  type="text"
                  value={reviewOrderNum}
                  onChange={(e) => setReviewOrderNum(e.target.value)}
                  placeholder="e.g. AC-123456"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                Review Headline (Optional)
              </label>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="e.g. Great quality!"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                Your Review *
              </label>
              <textarea
                rows={3}
                required
                minLength={6}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your thoughts on quality, sizing, or delivery..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              {submittingReview && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Submit Review</span>
            </button>
          </form>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="pt-10 border-t border-sky-100 dark:border-slate-800 space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#0284C7] dark:text-sky-300 mb-1">
                More to Explore
              </p>
              <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
                You May Also Like
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-sm font-bold text-[#0284C7] dark:text-sky-300 hover:underline"
            >
              Browse All
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {lightboxOpen && (
        <ImageLightbox
          images={images}
          initialIndex={activeImageIdx}
          title={product.name}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
