import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  MessageCircle,
  PackageSearch,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  UploadCloud,
  Zap,
} from "lucide-react";
import { getCategories, getProducts, getStoreSettings } from "@/lib/data";
import { normalizeWhatsAppNumber } from "@/lib/utils";
import { ProductCard } from "@/components/store/ProductCard";
import { HomeCategoryDropdown } from "@/components/store/HomeCategoryDropdown";
import { RecentlyViewedStrip } from "@/components/store/RecentlyViewedStrip";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, categories, featuredProducts, latestProducts, flashDeals] =
    await Promise.all([
      getStoreSettings(),
      getCategories(),
      getProducts({ featuredOnly: true, limit: 8 }),
      getProducts({ limit: 8 }),
      getProducts({ flashDealsOnly: true, limit: 4 }),
    ]);

  const showcaseProducts =
    featuredProducts.length > 0 ? featuredProducts : latestProducts;

  const whatsappUrl = `https://wa.me/${normalizeWhatsAppNumber(
    settings.whatsapp_number
  )}?text=${encodeURIComponent(
    `Hello ${settings.store_name || "ArikeCollections"}! I'd love to browse or inquire about your collection.`
  )}`;

  const heroBgUrl =
    settings.hero_media?.background?.url || "/images/hero-bg.jpg";
  const heroHighlights =
    settings.hero_media?.highlights?.length === 3
      ? settings.hero_media.highlights
      : [
          {
            title: "Curated Fashion & Bags",
            tag: "Signature Edit",
            url: "/images/highlight-fashion.jpg",
            href: "/shop?category=womens-fashion",
          },
          {
            title: "Beauty & Fine Jewellery",
            tag: "Luxe Essentials",
            url: "/images/highlight-beauty.jpg",
            href: "/shop?category=beauty-and-personal-care",
          },
          {
            title: "Smart Living & Gadgets",
            tag: "Modern Picks",
            url: "/images/highlight-gadgets.jpg",
            href: "/shop?category=gadgets-and-electronics",
          },
        ];

  return (
    <div className="bg-white dark:bg-[#050C1A]">
      {/* WHITE & SAPPHIRE ARCHITECTURAL EDITORIAL HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-white via-[#F4F8FF] to-[#E6F0FF] dark:from-[#050C1A] dark:via-[#081630] dark:to-[#0B1F44]">
        {/* Subtle Architectural Grid & Soft Blue Glow */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-sky-200/40 dark:bg-sky-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-blue-200/35 dark:bg-blue-600/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Editorial Copy */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              {settings.hero_badge && (
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white dark:bg-[#0F2042] border border-blue-200/80 dark:border-sky-500/30 shadow-2xs text-xs font-bold text-[#0F4C81] dark:text-sky-200">
                  <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-sky-300 shrink-0" />
                  <span className="truncate">{settings.hero_badge}</span>
                </div>
              )}

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-bold tracking-tight leading-[1.04] text-[#0A2540] dark:text-white">
                {settings.hero_title}
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                {settings.hero_subtitle}
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] text-white font-bold text-sm sm:text-base shadow-lg shadow-blue-900/20 transition-all"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>{settings.hero_cta_text || "Explore Collection"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/track-order"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-white dark:bg-[#0B172E] hover:bg-[#F0F6FF] text-[#0F4C81] dark:text-sky-200 border border-blue-200 dark:border-slate-700 font-bold text-sm sm:text-base shadow-xs transition-all"
                >
                  <PackageSearch className="h-4 w-4" />
                  <span>Track Order</span>
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 font-bold text-sm transition-all"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              </div>

              {/* Clean 3-Point Value Metrics Bar */}
              <div className="pt-4 grid grid-cols-3 gap-3 border-t border-blue-100 dark:border-slate-800 max-w-lg">
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-[#0F4C81] dark:text-sky-300">
                    37 States
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Nationwide Shipping
                  </p>
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-[#0F4C81] dark:text-sky-300">
                    Instant Proof
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Receipt or WhatsApp
                  </p>
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-extrabold text-[#0F4C81] dark:text-sky-300">
                    Curated Quality
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Verified Reviews
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Framed White & Sapphire Lookbook Showcase */}
            <div className="lg:col-span-6 space-y-4">
              {/* Main Framed Editorial Hero Image */}
              <div className="relative h-72 sm:h-96 rounded-[28px] overflow-hidden bg-white dark:bg-[#0B172E] border-4 border-white dark:border-slate-800 shadow-2xl shadow-blue-900/12">
                <Image
                  src={heroBgUrl}
                  alt={`${settings.store_name} editorial showroom`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover object-right"
                />

                {/* Top Floating White Glass Concierge Pill */}
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white/90 dark:bg-[#071124]/88 backdrop-blur-md border border-blue-100 dark:border-slate-700 shadow-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#1D4ED8] shrink-0" />
                    <span className="text-xs font-bold text-[#0A2540] dark:text-white truncate">
                      {settings.hero_card_eyebrow || "Signature Edit"} •{" "}
                      {settings.hero_card_title || "Shop Smart, Shop Arike"}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-[#0F4C81] dark:text-sky-300 shrink-0">
                    {settings.whatsapp_number}
                  </span>
                </div>

                {/* Bottom Floating CTA Bar */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white/92 dark:bg-[#071124]/90 backdrop-blur-md border border-blue-100 dark:border-slate-700 shadow-md">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F4C81] dark:text-sky-300">
                      New Season Arrivals
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#0A2540] dark:text-white truncate">
                      Explore curated pieces ready for dispatch
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] text-white text-xs font-bold shrink-0 transition-colors"
                  >
                    <span>Shop</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* 3 Compact Department Spotlight Cards underneath */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {heroHighlights.map((item, idx) => (
                  <Link
                    key={`${item.title}-${idx}`}
                    href={item.href || "/shop"}
                    className="group flex sm:flex-col items-center sm:items-stretch gap-3 sm:gap-2.5 p-2.5 rounded-2xl bg-white/95 dark:bg-[#0B172E] border border-blue-100 dark:border-slate-800 hover:border-[#0F4C81]/50 hover:shadow-md transition-all"
                  >
                    <div className="relative h-16 w-16 sm:h-28 sm:w-full rounded-xl overflow-hidden bg-[#F4F8FF] dark:bg-[#071124] shrink-0">
                      <Image
                        src={item.url}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 80px, 200px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="min-w-0 flex-1 flex items-center justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0F4C81] dark:text-sky-300 truncate">
                          {item.tag}
                        </span>
                        <h2 className="text-xs font-bold text-[#0A2540] dark:text-white truncate">
                          {item.title}
                        </h2>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-[#0F4C81] dark:text-sky-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DEPARTMENT BAR */}
      <HomeCategoryDropdown categories={categories} />

      {/* FLASH DEALS SECTION (Only rendered when real deals exist in DB) */}
      {flashDeals.length > 0 && (
        <section className="bg-gradient-to-r from-[#093258] via-[#0F4C81] to-[#1D4ED8] text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-200 mb-1.5">
                  <Zap className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
                  Limited Value Offers
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  Flash Deals &amp; Markdowns
                </h2>
              </div>
              <Link
                href="/shop?deals=true"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#0F4C81] hover:bg-sky-50 text-xs sm:text-sm font-bold transition-colors self-start sm:self-auto"
              >
                <span>View All Deals</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-6">
              {flashDeals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED / LATEST PRODUCTS SECTION */}
      <section className="bg-[#F8FBFF] dark:bg-[#071124] border-b border-blue-100/80 dark:border-slate-800 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#0F4C81] dark:text-sky-300 mb-1.5">
                {featuredProducts.length > 0
                  ? "Handpicked Selection"
                  : "Fresh Arrivals"}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A2540] dark:text-white">
                {featuredProducts.length > 0
                  ? "Featured Collection"
                  : "Latest Arrivals"}
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F4C81] dark:text-sky-300 hover:underline"
            >
              <span>Shop Full Catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {showcaseProducts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-blue-200 dark:border-slate-700 bg-white dark:bg-[#0B172E] p-12 text-center">
              <ShoppingBag className="h-12 w-12 text-[#0F4C81]/40 dark:text-slate-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-[#0A2540] dark:text-white">
                Your catalog is ready
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md mx-auto">
                Products added in the {settings.store_name} Admin Dashboard will
                appear here right away.
              </p>
              <Link
                href="/admin"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] text-white text-sm font-semibold transition-colors"
              >
                Open Admin Portal
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {showcaseProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* RECENTLY VIEWED (ONLY SHOWS ONCE SHOPPER CLICKS PRODUCTS) */}
      <RecentlyViewedStrip />

      {/* SEAMLESS 4-STEP ORDERING GUIDE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#0F4C81] dark:text-sky-300 mb-2">
            Seamless Shopping Experience
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A2540] dark:text-white">
            Order, Upload Proof &amp; Track Live
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2">
            Shop effortlessly with promo codes, state-based delivery rates,
            direct bank transfer, and real-time order tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: "01",
              title: "Curate Your Bag",
              desc: "Select your pieces, preferred sizes or colors, and apply any promo code at checkout.",
              icon: ShoppingBag,
            },
            {
              step: "02",
              title: "Transfer to Bank",
              desc: "Copy our verified bank account details shown immediately on your order confirmation page.",
              icon: Building2,
            },
            {
              step: "03",
              title: "Upload Receipt or Chat",
              desc: "Upload your transfer screenshot directly on the page or confirm via WhatsApp in one tap.",
              icon: UploadCloud,
            },
            {
              step: "04",
              title: "Track to Doorstep",
              desc: "Follow your package status live from confirmation through nationwide delivery.",
              icon: Truck,
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-3xl border border-blue-100 dark:border-slate-800 bg-white dark:bg-[#0B172E] p-6 hover:border-blue-300 dark:hover:border-sky-500/40 hover:shadow-lg hover:shadow-blue-900/5 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="h-11 w-11 rounded-2xl bg-[#F0F6FF] dark:bg-[#1D4ED8]/20 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center">
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="font-display text-3xl font-bold text-blue-100 dark:text-slate-700">
                  {item.step}
                </span>
              </div>
              <h3 className="text-base font-bold text-[#0A2540] dark:text-white mb-1.5">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: ShieldCheck,
              title: "Verified Quality",
              desc: "Carefully inspected items before dispatch.",
            },
            {
              icon: CheckCircle2,
              title: "Transparent Pricing",
              desc: "Clear delivery rates & promo discounts at checkout.",
            },
            {
              icon: MessageCircle,
              title: "Dedicated Support",
              desc: `Reach us anytime on ${settings.whatsapp_number}.`,
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#F8FBFF] dark:bg-[#0B172E] border border-blue-100/80 dark:border-slate-800"
            >
              <div className="h-10 w-10 rounded-xl bg-white dark:bg-[#1D4ED8]/20 border border-blue-100 dark:border-transparent text-[#0F4C81] dark:text-sky-300 flex items-center justify-center shrink-0">
                <pillar.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0A2540] dark:text-white">
                  {pillar.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {pillar.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
