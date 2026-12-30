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
  Zap,
} from "lucide-react";
import { getCategories, getProducts, getStoreSettings } from "@/lib/data";
import { normalizeWhatsAppNumber } from "@/lib/utils";
import { ProductCard } from "@/components/store/ProductCard";
import { HomeCategoryDropdown } from "@/components/store/HomeCategoryDropdown";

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
    <div className="bg-white dark:bg-[#040B16]">
      {/* SHARP WHITE & SKY BLUE EDITORIAL HERO */}
      <section className="relative overflow-hidden bg-white dark:bg-[#040B16]">
        {/* Crisp Sky Blue Accent Glow */}
        <div
          className="pointer-events-none absolute -top-28 right-0 h-[420px] w-[420px] rounded-full bg-sky-400/18 dark:bg-sky-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-x-12 lg:gap-y-6 items-start lg:items-center">
            {/* 1. Badge & Headline (Top on Mobile, Top-Left on Desktop) */}
            <div className="lg:col-span-6 order-1 space-y-3.5 sm:space-y-5">
              {settings.hero_badge && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 dark:bg-sky-500/15 border border-sky-300 dark:border-sky-500/30 text-[11px] sm:text-xs font-bold text-[#0284C7] dark:text-sky-300 max-w-full">
                  <Sparkles className="h-3.5 w-3.5 text-[#0EA5E9] shrink-0" />
                  <span className="truncate">{settings.hero_badge}</span>
                </div>
              )}

              <h1 className="font-display text-[34px] sm:text-5xl lg:text-[62px] font-bold tracking-tight leading-[1.06] text-slate-900 dark:text-white">
                {settings.hero_title}
              </h1>
            </div>

            {/* 2. Hero Visual Showcase (Middle on Mobile mixed with text, Right Column on Desktop) */}
            <div className="lg:col-span-6 lg:row-span-2 order-2 space-y-3">
              <div className="relative h-60 sm:h-88 lg:h-96 rounded-3xl overflow-hidden bg-white dark:bg-[#0B172E] border-2 border-sky-200 dark:border-slate-800 shadow-xl shadow-sky-500/15">
                <Image
                  src={heroBgUrl}
                  alt={`${settings.store_name} showroom`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover object-right"
                />
                <div className="absolute top-3 left-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 dark:bg-[#071124]/90 backdrop-blur-md border border-sky-200 dark:border-slate-700 shadow-sm max-w-[calc(100%-1.5rem)]">
                  <span className="h-2 w-2 rounded-full bg-[#0EA5E9] shrink-0" />
                  <span className="text-[11px] sm:text-xs font-bold text-slate-900 dark:text-white truncate">
                    {settings.hero_card_eyebrow || "Signature Edit"} •{" "}
                    {settings.hero_card_title || "Shop Smart, Shop Arike"}
                  </span>
                </div>
              </div>

              {/* 3 Clean Category Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {heroHighlights.map((item, idx) => (
                  <Link
                    key={`${item.title}-${idx}`}
                    href={item.href || "/shop"}
                    className="group flex sm:flex-col items-center sm:items-stretch gap-3 sm:gap-2 p-2.5 rounded-2xl bg-white dark:bg-[#0B172E] border border-sky-200/80 dark:border-slate-800 hover:border-[#0EA5E9] hover:shadow-md hover:shadow-sky-500/15 transition-all"
                  >
                    <div className="relative h-14 w-14 sm:h-26 sm:w-full rounded-xl overflow-hidden bg-sky-50 dark:bg-[#071124] shrink-0">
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
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-300 truncate">
                          {item.tag}
                        </span>
                        <h2 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {item.title}
                        </h2>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 text-[#0284C7] dark:text-sky-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* 3. Subtitle, Actions & Trust Pills (After Hero Media on Mobile, Bottom-Left on Desktop) */}
            <div className="lg:col-span-6 order-3 space-y-4 sm:space-y-5">
              <p className="text-sm sm:text-base lg:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
                {settings.hero_subtitle}
              </p>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-0.5">
                <Link
                  href="/shop"
                  className="col-span-2 inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:from-[#0369A1] hover:to-[#0284C7] text-white font-bold text-sm sm:text-base shadow-lg shadow-sky-500/30 transition-all"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>{settings.hero_cta_text || "Explore Collection"}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  href="/track-order"
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-3 sm:py-3.5 rounded-full bg-white dark:bg-[#0B172E] hover:bg-sky-50 text-[#0284C7] dark:text-sky-300 border-2 border-sky-200 dark:border-sky-500/40 font-bold text-xs sm:text-base transition-all"
                >
                  <PackageSearch className="h-4 w-4 shrink-0" />
                  <span>Track Order</span>
                </Link>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-3 sm:py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-500/20 transition-all"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>WhatsApp</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0EA5E9]" />
                  Nigeria &amp; Global Trade
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0EA5E9]" />
                  Retail, Wholesale &amp; Pre-Order
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0EA5E9]" />
                  Multi-Currency Checkout
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY BAR */}
      <HomeCategoryDropdown categories={categories} />

      {/* FLASH DEALS SECTION (Only rendered when deals exist in DB) */}
      {flashDeals.length > 0 && (
        <section className="bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-100 mb-1.5">
                  <Zap className="h-3.5 w-3.5 text-amber-300 fill-amber-300" />
                  Special Offers
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  Flash Deals
                </h2>
              </div>
              <Link
                href="/shop?deals=true"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#0284C7] hover:bg-sky-50 text-xs sm:text-sm font-bold transition-colors self-start sm:self-auto shadow-sm"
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

      {/* FEATURED / LATEST PRODUCTS */}
      <section className="bg-sky-50/40 dark:bg-[#071124] border-b border-sky-100 dark:border-slate-800 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#0284C7] dark:text-sky-400 mb-1.5">
                {featuredProducts.length > 0
                  ? "Handpicked Selection"
                  : "Fresh Arrivals"}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                {featuredProducts.length > 0
                  ? "Featured Collection"
                  : "Latest Arrivals"}
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0284C7] dark:text-sky-300 hover:text-[#0369A1]"
            >
              <span>Shop Full Catalog</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {showcaseProducts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-sky-300 dark:border-slate-700 bg-white dark:bg-[#0B172E] p-12 text-center">
              <ShoppingBag className="h-12 w-12 text-[#0EA5E9] mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                New arrivals coming soon
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md mx-auto">
                We are curating fresh items for {settings.store_name}. Check
                back shortly or reach out to our team for custom requests.
              </p>
              <Link
                href="/support"
                className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold shadow-md shadow-sky-500/20"
              >
                Contact Support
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

      {/* SIMPLE 3-STEP ORDERING GUIDE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.2em] text-[#0284C7] dark:text-sky-400 mb-2">
            Simple &amp; Fast Checkout
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
            How to Order &amp; Track
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2">
            Select your items, pay via bank transfer, upload your receipt or
            confirm on WhatsApp, and track delivery live.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: "01",
              title: "Pick Your Items & Checkout",
              desc: "Add pieces to your cart, apply any promo code, and enter your delivery details.",
              icon: ShoppingBag,
            },
            {
              step: "02",
              title: "Bank Transfer & Receipt",
              desc: "Transfer the exact total to our verified account, then upload your receipt or confirm on WhatsApp.",
              icon: Building2,
            },
            {
              step: "03",
              title: "Track Live to Doorstep",
              desc: "Track your package status in real time until fast delivery arrives nationwide.",
              icon: Truck,
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-3xl border border-sky-100 dark:border-slate-800 bg-white dark:bg-[#0B172E] p-6 sm:p-7 hover:border-[#0EA5E9] hover:shadow-lg hover:shadow-sky-500/10 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="h-12 w-12 rounded-2xl bg-sky-50 dark:bg-sky-500/20 text-[#0284C7] dark:text-sky-300 flex items-center justify-center">
                  <item.icon className="h-6 w-6" />
                </div>
                <span className="font-display text-3xl font-bold text-sky-200 dark:text-slate-700">
                  {item.step}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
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
              desc: "Carefully inspected items before every dispatch.",
            },
            {
              icon: Truck,
              title: "Nigeria & International",
              desc: "37 Nigerian states + global shipping for overseas shoppers.",
            },
            {
              icon: MessageCircle,
              title: "Human WhatsApp Support",
              desc: `Chat directly anytime on ${settings.whatsapp_number}.`,
            },
          ].map((pillar) => (
            <div
              key={pillar.title}
              className="flex items-start gap-3.5 p-4 rounded-2xl bg-sky-50/70 dark:bg-[#0B172E] border border-sky-100 dark:border-slate-800"
            >
              <div className="h-10 w-10 rounded-xl bg-white dark:bg-sky-500/20 text-[#0284C7] dark:text-sky-300 border border-sky-100 dark:border-transparent flex items-center justify-center shrink-0">
                <pillar.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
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
