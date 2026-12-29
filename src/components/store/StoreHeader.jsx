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
    { href: "/categories", label: "Departments" },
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
      {/* Crisp Sapphire Announcement & Quick Utility Strip */}
      <div className="bg-gradient-to-r from-[#093258] via-[#0F4C81] to-[#1D4ED8] text-white text-[11px] sm:text-xs py-2 px-3 sm:px-6 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <p className="truncate font-medium tracking-wide text-white/95">
            {settings.announcement_text ||
              "New Arrivals Weekly • Curated Fashion, Bags, Beauty & Lifestyle • Fast Delivery Nationwide"}
          </p>
          <div className="hidden md:flex items-center gap-4 shrink-0">
            <Link
              href="/track-order"
              className="inline-flex items-center gap-1.5 font-semibold text-sky-100 hover:text-white transition-colors"
            >
              <PackageSearch className="h-3.5 w-3.5" />
              <span>Track Order</span>
            </Link>
            <span className="text-white/30">|</span>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-sky-200 transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-300" />
              <span>{settings.whatsapp_number}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main White Boutique Glass Header */}
      <div className="bg-white/95 dark:bg-[#071124]/95 backdrop-blur-lg border-b border-blue-100/90 dark:border-slate-800 shadow-xs transition-colors">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-19 flex items-center justify-between gap-3">
          <Link href="/" className="shrink-0 focus:outline-none">
            <BrandLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative px-3.5 py-2 rounded-full text-sm font-semibold transition-all ${
                    active
                      ? "bg-[#F0F6FF] dark:bg-[#1D4ED8]/25 text-[#0F4C81] dark:text-sky-200"
                      : "text-slate-700 dark:text-slate-200 hover:text-[#0F4C81] dark:hover:text-sky-300 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-[#0F4C81] dark:bg-sky-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Inline Search on xl+, Mobile Search, Theme, Wishlist, Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className="hidden xl:flex items-center relative w-56"
            >
              <Search className="h-4 w-4 text-slate-400 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search collection..."
                className="w-full pl-9 pr-3 py-2 rounded-full bg-[#F4F8FF] dark:bg-[#0D1A33] border border-blue-100 dark:border-slate-700 text-xs font-medium text-[#0A2540] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#0F4C81]"
              />
            </form>

            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => !prev);
                setMobileMenuOpen(false);
              }}
              className="xl:hidden h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center border border-blue-100 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-[#0F4C81] dark:text-sky-300 hover:bg-[#E0EEFF] transition-colors cursor-pointer shrink-0"
              aria-label="Search products"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            <button
              type="button"
              onClick={openWishlist}
              className="relative h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center border border-blue-100 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-800 text-[#0F4C81] dark:text-sky-300 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 dark:hover:bg-rose-500/15 transition-colors cursor-pointer shrink-0"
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
              className="relative inline-flex items-center justify-center gap-1.5 h-9 px-3 sm:h-10 sm:px-4 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] dark:hover:bg-[#1E40AF] text-white text-xs sm:text-sm font-semibold shadow-sm shadow-blue-900/20 transition-colors cursor-pointer shrink-0"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Bag</span>
              {totalItems > 0 && (
                <span className="inline-flex items-center justify-center min-w-4.5 h-4.5 px-1 rounded-full bg-white text-[#0F4C81] text-[11px] font-bold">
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
              className="lg:hidden h-9 w-9 rounded-full flex items-center justify-center text-[#0A2540] dark:text-white bg-[#F4F8FF] dark:bg-slate-800 border border-blue-100 dark:border-slate-700 hover:bg-[#E0EEFF] cursor-pointer shrink-0"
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

        {/* Expandable Search Bar (for screens < xl) */}
        {mobileSearchOpen && (
          <div className="xl:hidden border-t border-blue-100 dark:border-slate-800 bg-[#F8FBFF] dark:bg-[#0B1528] px-3 sm:px-4 py-3">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-2xl mx-auto flex items-center gap-2"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="h-4 w-4 text-slate-400 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search dresses, bags, shoes, gadgets..."
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white dark:bg-[#0F1C34] border border-blue-200 dark:border-slate-700 text-[#0A2540] dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/35 focus:border-[#0F4C81]"
                />
              </div>
              <button
                type="submit"
                className="px-4 sm:px-5 py-2.5 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-blue-100 dark:border-slate-800 bg-white dark:bg-[#071124] px-4 py-4 space-y-2 shadow-xl">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`block px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    active
                      ? "bg-[#0F4C81] dark:bg-[#1D4ED8] text-white"
                      : "text-[#0A2540] dark:text-slate-100 hover:bg-[#F4F8FF] dark:hover:bg-slate-800 hover:text-[#0F4C81]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-2 mt-2 border-t border-blue-100 dark:border-slate-800 flex items-center justify-between gap-3 px-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-200">
                Dark / Light Appearance
              </span>
              <ThemeToggle />
            </div>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/70 dark:border-emerald-500/30"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp Concierge ({settings.whatsapp_number})</span>
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
