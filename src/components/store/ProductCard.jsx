"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  Eye,
  Flame,
  Heart,
  Maximize2,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/context/CartContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useWishlist } from "@/context/WishlistContext";
import { getColorSwatch } from "@/lib/utils";
import { QuickViewModal } from "@/components/store/QuickViewModal";
import { ImageLightbox } from "@/components/store/ImageLightbox";

export function ProductCard({ product }) {
  const { items: cartItems, addItem, openCart } = useCart();
  const { formatMoney } = useCurrency();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const images = product.images || [];
  const primaryImage = images[0]?.url ?? null;
  const secondaryImage = images[1]?.url ?? null;
  const sizes = product.sizes || [];
  const colors = product.colors || [];
  const hasVariants = sizes.length > 0 || colors.length > 0;
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 3;
  const liked = isWishlisted(product.id);
  const marketMeta = product.market_meta || {};
  const isPreOrder = marketMeta.sourcing === "china_preorder";
  const hasWholesale =
    marketMeta.wholesale_min_qty >= 2 && Number(marketMeta.wholesale_price) > 0;

  const inCartQty = cartItems
    .filter((i) => i.productId === product.id)
    .reduce((sum, i) => sum + i.quantity, 0);
  const isInCart = inCartQty > 0;

  const hasDiscount =
    product.compare_at_price && product.compare_at_price > product.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.compare_at_price - product.price) /
          product.compare_at_price) *
          100
      )
    : 0;

  function handleQuickAction(e) {
    e.preventDefault();
    e.stopPropagation();

    if (outOfStock) return;

    if (isInCart) {
      openCart();
      return;
    }

    if (hasVariants) {
      setQuickViewOpen(true);
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      wholesaleMinQty: marketMeta.wholesale_min_qty || null,
      wholesalePrice: marketMeta.wholesale_price || null,
      unitLabel: marketMeta.unit_label || "Piece",
      image: primaryImage,
      selectedSize: null,
      selectedColor: null,
      quantity: 1,
      maxStock: product.stock,
    });
  }

  function handleToggleWishlist(e) {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product);
    toast.success(
      added ? `Saved "${product.name}" to wishlist` : "Removed from wishlist"
    );
  }

  async function handleShare(e) {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/product/${product.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} (${formatMoney(Number(product.price))}) on ArikeCollections`,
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

  return (
    <>
      <div className="group bg-white dark:bg-[#0B172E] rounded-3xl border border-sky-200/80 dark:border-slate-800 overflow-hidden hover:shadow-xl hover:shadow-sky-500/15 hover:border-[#0EA5E9] transition-all duration-300 flex flex-col">
        <div className="relative aspect-[4/5] bg-white dark:bg-[#071124] overflow-hidden border-b border-sky-100 dark:border-slate-800/80">
          <Link href={`/product/${product.slug}`} className="block h-full w-full">
            {primaryImage ? (
              <>
                <Image
                  src={primaryImage}
                  alt={product.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className={`object-contain p-2.5 transition-all duration-500 ${
                    secondaryImage
                      ? "group-hover:opacity-0 group-hover:scale-[1.03]"
                      : "group-hover:scale-[1.03]"
                  }`}
                />
                {secondaryImage && (
                  <Image
                    src={secondaryImage}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-contain p-2.5 opacity-0 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-500"
                  />
                )}
              </>
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center text-sky-300 dark:text-slate-600 bg-sky-50/50 dark:bg-slate-900">
                <ShoppingBag className="h-10 w-10 mb-2" />
                <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
                  No image yet
                </span>
              </div>
            )}
          </Link>

          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
            {product.is_flash_deal && !outOfStock && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#0284C7] text-white text-[10px] font-bold shadow-xs">
                <Zap className="h-2.5 w-2.5 text-amber-300 fill-amber-300" />
                Flash Deal
              </span>
            )}
            {hasDiscount && (
              <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] sm:text-[11px] font-bold shadow-xs w-fit">
                -{discountPercent}%
              </span>
            )}
            {product.is_featured && !outOfStock && !product.is_flash_deal && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0EA5E9] text-white text-[10px] font-bold">
                <Sparkles className="h-2.5 w-2.5" />
                Featured
              </span>
            )}
            {isPreOrder && !outOfStock && (
              <span className="px-2 py-0.5 rounded-full bg-indigo-600/95 text-white text-[10px] font-bold shadow-xs w-fit">
                Pre-Order
              </span>
            )}
            {lowStock && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold shadow-xs w-fit">
                <Flame className="h-2.5 w-2.5" />
                {product.stock} left
              </span>
            )}
            {outOfStock && (
              <span className="px-2 py-0.5 rounded-full bg-slate-900/90 text-white text-[10px] font-semibold w-fit">
                Sold Out
              </span>
            )}
          </div>

          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-label={liked ? "Remove from wishlist" : "Save to wishlist"}
              title={liked ? "Saved to Wishlist" : "Save to Wishlist"}
              className={`h-8 w-8 rounded-full flex items-center justify-center backdrop-blur-md shadow-sm transition-all cursor-pointer ${
                liked
                  ? "bg-rose-600 text-white scale-105"
                  : "bg-white/95 dark:bg-[#060D1B]/85 text-slate-800 dark:text-white hover:bg-rose-50 hover:text-rose-600 border border-sky-100 dark:border-slate-700"
              }`}
            >
              <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
            </button>

            {primaryImage && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                aria-label="Preview full image"
                title="Preview Full Image"
                className="h-8 w-8 rounded-full bg-white/95 dark:bg-[#060D1B]/85 text-slate-800 dark:text-white border border-sky-100 dark:border-slate-700 hover:bg-[#0284C7] hover:text-white flex items-center justify-center backdrop-blur-md shadow-sm transition-all cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickViewOpen(true);
              }}
              aria-label="Quick view product"
              title="Quick View"
              className="h-8 w-8 rounded-full bg-white/95 dark:bg-[#060D1B]/85 text-slate-800 dark:text-white border border-sky-100 dark:border-slate-700 hover:bg-[#0284C7] hover:text-white flex items-center justify-center backdrop-blur-md shadow-sm sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
            >
              <Eye className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share product"
              title="Share Product"
              className="h-8 w-8 rounded-full bg-white/95 dark:bg-[#060D1B]/85 text-slate-800 dark:text-white border border-sky-100 dark:border-slate-700 hover:bg-[#0284C7] hover:text-white flex items-center justify-center backdrop-blur-md shadow-sm sm:opacity-0 sm:group-hover:opacity-100 transition-all cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-4 flex flex-col flex-1">
          <div className="flex items-center justify-between gap-1.5 mb-1">
            {product.category ? (
              <Link
                href={`/shop?category=${product.category.slug}`}
                className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-400 hover:underline truncate"
              >
                {product.category.name}
              </Link>
            ) : (
              <span />
            )}

            {product.reviewCount > 0 && (
              <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-300 shrink-0">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {product.avgRating}
              </span>
            )}
          </div>

          <Link
            href={`/product/${product.slug}`}
            className="text-xs sm:text-[15px] font-bold text-slate-900 dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-sky-300 transition-colors line-clamp-2 leading-snug"
          >
            {product.name}
          </Link>

          {(colors.length > 0 || sizes.length > 0) && (
            <div className="mt-2 space-y-1.5">
              {colors.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap">
                  {colors.slice(0, 5).map((color) => (
                    <span
                      key={color}
                      title={color}
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full border border-black/15 dark:border-white/25 shadow-2xs"
                      style={{ background: getColorSwatch(color) }}
                    />
                  ))}
                  {colors.length > 5 && (
                    <span className="text-[10px] font-semibold text-slate-500">
                      +{colors.length - 5}
                    </span>
                  )}
                </div>
              )}

              {sizes.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap">
                  {sizes.slice(0, 3).map((size) => (
                    <span
                      key={size}
                      className="px-1.5 py-0.5 rounded-md bg-sky-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[10px] font-semibold border border-sky-100 dark:border-slate-700"
                    >
                      {size}
                    </span>
                  ))}
                  {sizes.length > 3 && (
                    <span className="text-[10px] font-semibold text-slate-500">
                      +{sizes.length - 3}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm sm:text-lg font-extrabold text-[#0284C7] dark:text-sky-300 truncate">
                {formatMoney(Number(product.price))}
              </p>
              {hasDiscount && (
                <p className="text-[11px] sm:text-xs text-slate-400 line-through">
                  {formatMoney(Number(product.compare_at_price))}
                </p>
              )}
              {hasWholesale && (
                <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 truncate mt-0.5">
                  Bulk {marketMeta.wholesale_min_qty}+:{" "}
                  {formatMoney(Number(marketMeta.wholesale_price))}
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleQuickAction}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer shrink-0 ${
                outOfStock
                  ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                  : isInCart
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                    : "bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-sm shadow-sky-500/20"
              }`}
            >
              {isInCart ? (
                <>
                  <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5 stroke-[2.5]" />
                  <span>In Cart ({inCartQty})</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  <span>{hasVariants ? "Select" : "Add"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {quickViewOpen && (
        <QuickViewModal
          product={product}
          onClose={() => setQuickViewOpen(false)}
        />
      )}

      {lightboxOpen && (
        <ImageLightbox
          images={images}
          initialIndex={0}
          title={product.name}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  );
}
