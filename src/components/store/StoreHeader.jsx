"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Heart,
  Menu,
  MessageCircle,
  PackageSearch,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CurrencySwitcher } from "@/components/store/CurrencySwitcher";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { normalizeWhatsAppNumber } from "@/lib/utils";

export function StoreHeader({ settings }) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, cartBump, openCart } = useCart();
  const { count: wishlistCount, openWishlist } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const whatsappUrl = `https://wa.me/${normalizeWhatsAppNumber(
    settings.whatsapp_number
  )}?text=${encodeURIComponent(
    `Hello ${settings.store_name || "ArikeCollections"}! I would like to inquire about a product.`
  )}`;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/categories", label: "Categories" },
    { href: "/track-order", label: "Track Order" },
    { href: "/how-to-order", label: "How to Order" },
    { href: "/support", label: "Support" },
  ];

  function isLinkActive(href) {
    if (href === "/") return pathname === "/";
    if (href === "/shop") {
      return pathname === "/shop" || pathname.startsWith("/product/");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const q = searchTerm.trim();
    setMobileSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Vibrant Sky Blue Top Strip */}
      <div className="bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white text-[11px] sm:text-xs py-1.5 sm:py-2 px-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5 sm:gap-4">
          <p className="min-w-0 flex-1 truncate font-semibold tracking-wide text-white">
            {settings.announcement_text ||
              "New Arrivals Weekly • Curated Fashion, Bags, Beauty & Lifestyle • Fast Delivery Nationwide"}
          </p>
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <CurrencySwitcher variant="topbar" compact />
            <div className="hidden md:flex items-center gap-3 shrink-0">
              <span className="text-white/40">|</span>
              <Link
                href="/track-order"
                className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-sky-100 whitespace-nowrap transition-colors"
              >
                <PackageSearch className="h-3.5 w-3.5 shrink-0" />
                <span>Track Order</span>
              </Link>
              <span className="text-white/40">|</span>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-sky-100 whitespace-nowrap transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5 text-emerald-200 shrink-0" />
                <span>{settings.whatsapp_number}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Crisp Pure White Header */}
      <div className="bg-white/95 dark:bg-[#071124]/95 backdrop-blur-lg border-b border-sky-200/80 dark:border-slate-800 shadow-xs transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-19 flex items-center justify-between gap-2 sm:gap-3">
          <Link href="/" className="shrink-0 focus:outline-none">
            <BrandLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`px-2.5 xl:px-3.5 py-2 rounded-full text-[13px] xl:text-sm font-bold whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? "bg-[#0284C7] text-white shadow-sm shadow-sky-500/25"
                      : "text-slate-700 dark:text-slate-200 hover:text-[#0284C7] dark:hover:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-800/60"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden 2xl:flex items-center relative w-48"
            >
              <Search className="h-4 w-4 text-[#0284C7] dark:text-sky-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-9 pr-3 py-2 rounded-full bg-sky-50/70 dark:bg-[#0D1A33] border border-sky-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40 focus:border-[#0284C7]"
              />
            </form>

            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              className="2xl:hidden h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center border border-sky-200 dark:border-slate-700 bg-sky-50 dark:bg-slate-800 text-[#0284C7] dark:text-sky-300 hover:bg-sky-100 transition-colors cursor-pointer shrink-0"
              aria-label="Search products"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            <div className="hidden sm:flex items-center">
              <ThemeToggle />
            </div>

            <button
              type="button"
              onClick={openWishlist}
              className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center border border-sky-200 dark:border-slate-700 bg-sky-50 dark:bg-slate-800 text-[#0284C7] dark:text-sky-300 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer shrink-0"
              aria-label="Open saved wishlist"
              title="Saved Wishlist"
            >
              <Heart className="h-4.5 w-4.5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                  {wishlistCount}
                </span>
              )}
            </button>

            <motion.button
              key={`bag-btn-${cartBump}`}
              type="button"
              onClick={openCart}
              initial={cartBump > 0 ? { scale: 1.15 } : false}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 20 }}
              className="relative inline-flex items-center justify-center gap-1.5 h-9 px-3 sm:h-10 sm:px-4 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-bold whitespace-nowrap shadow-md shadow-sky-500/25 transition-colors cursor-pointer shrink-0"
              aria-label="Open shopping cart"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Cart</span>
              {totalItems > 0 && (
                <span className="inline-flex items-center justify-center min-w-4.5 h-4.5 px-1 rounded-full bg-white text-[#0284C7] text-[11px] font-extrabold">
                  {totalItems}
                </span>
              )}
            </motion.button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setMobileSearchOpen(false);
              }}
              className="lg:hidden h-9 w-9 rounded-full flex items-center justify-center text-slate-900 dark:text-white bg-sky-50 dark:bg-slate-800 border border-sky-200 dark:border-slate-700 hover:bg-sky-100 cursor-pointer shrink-0"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {mobileSearchOpen && (
          <div className="2xl:hidden border-t border-sky-100 dark:border-slate-800 bg-sky-50/60 dark:bg-[#0B1528] px-3 sm:px-4 py-3">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-2xl mx-auto flex items-center gap-2"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="h-4 w-4 text-[#0284C7] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search dresses, bags, shoes, gadgets..."
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white dark:bg-[#0F1C34] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
                />
              </div>
              <button
                type="submit"
                className="px-4 sm:px-5 py-2.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold transition-colors cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-sky-100 dark:border-slate-800 bg-white dark:bg-[#071124] px-4 py-4 space-y-2 shadow-xl">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`block px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                    active
                      ? "bg-[#0284C7] text-white"
                      : "text-slate-800 dark:text-slate-100 hover:bg-sky-50 dark:hover:bg-slate-800 hover:text-[#0284C7]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-2 mt-2 border-t border-sky-100 dark:border-slate-800 flex items-center justify-between gap-3 px-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-200">
                Appearance
              </span>
              <ThemeToggle />
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white bg-emerald-500 hover:bg-emerald-600"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp ({settings.whatsapp_number})</span>
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
