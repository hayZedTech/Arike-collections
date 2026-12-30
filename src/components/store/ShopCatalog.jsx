"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Boxes,
  ChevronLeft,
  ChevronRight,
  Clock,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
  Zap,
} from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";

export function ShopCatalog({
  products = [],
  categories = [],
  initialCategory = "",
  initialSearch = "",
  initialSort = "newest",
  initialInStockOnly = false,
  initialDealsOnly = false,
}) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchValue, setSearchValue] = useState(initialSearch);
  const [sort, setSort] = useState(initialSort);
  const [inStockOnly, setInStockOnly] = useState(initialInStockOnly);
  const [dealsOnly, setDealsOnly] = useState(initialDealsOnly);
  const [tradeMode, setTradeMode] = useState("all");
  const categoryRailRef = useRef(null);

  function scrollCategories(direction) {
    categoryRailRef.current?.scrollBy({
      left: direction * 280,
      behavior: "smooth",
    });
  }

  function syncUrl(nextCat, nextSearch, nextSort, nextInStock, nextDeals) {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (nextCat) params.set("category", nextCat);
    if (nextSearch.trim()) params.set("search", nextSearch.trim());
    if (nextSort && nextSort !== "newest") params.set("sort", nextSort);
    if (nextInStock) params.set("inStock", "true");
    if (nextDeals) params.set("deals", "true");
    const qs = params.toString();
    const nextUrl = qs ? `/shop?${qs}` : "/shop";
    window.history.replaceState(null, "", nextUrl);
  }

  function handleCategoryChange(slug) {
    setActiveCategory(slug);
    syncUrl(slug, searchValue, sort, inStockOnly, dealsOnly);
  }

  function handleSearchChange(val) {
    setSearchValue(val);
    syncUrl(activeCategory, val, sort, inStockOnly, dealsOnly);
  }

  function handleSortChange(val) {
    setSort(val);
    syncUrl(activeCategory, searchValue, val, inStockOnly, dealsOnly);
  }

  function handleInStockChange(checked) {
    setInStockOnly(checked);
    syncUrl(activeCategory, searchValue, sort, checked, dealsOnly);
  }

  function handleDealsChange(checked) {
    setDealsOnly(checked);
    syncUrl(activeCategory, searchValue, sort, inStockOnly, checked);
  }

  function handleReset() {
    setActiveCategory("");
    setSearchValue("");
    setSort("newest");
    setInStockOnly(false);
    setDealsOnly(false);
    setTradeMode("all");
    syncUrl("", "", "newest", false, false);
  }

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === activeCategory) || null,
    [categories, activeCategory]
  );

  const countBySlug = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const slug = p.category?.slug;
      if (slug) map.set(slug, (map.get(slug) || 0) + 1);
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = products;

    if (activeCategory) {
      list = list.filter((p) => p.category?.slug === activeCategory);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    if (dealsOnly) {
      list = list.filter(
        (p) =>
          p.is_flash_deal ||
          (p.compare_at_price && Number(p.compare_at_price) > Number(p.price))
      );
    }

    if (tradeMode === "ready") {
      list = list.filter((p) => p.market_meta?.sourcing !== "china_preorder");
    } else if (tradeMode === "preorder") {
      list = list.filter((p) => p.market_meta?.sourcing === "china_preorder");
    } else if (tradeMode === "wholesale") {
      list = list.filter(
        (p) =>
          p.market_meta?.wholesale_min_qty >= 2 &&
          Number(p.market_meta?.wholesale_price) > 0
      );
    }

    const q = searchValue.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.category?.name && p.category.name.toLowerCase().includes(q)) ||
          (Array.isArray(p.sizes) &&
            p.sizes.some((s) => String(s).toLowerCase().includes(q))) ||
          (Array.isArray(p.colors) &&
            p.colors.some((c) => String(c).toLowerCase().includes(q)))
      );
    }

    if (sort === "price_asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sort === "price_desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (sort === "rating_desc") {
      return [...list].sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0));
    }
    return list;
  }, [
    products,
    activeCategory,
    inStockOnly,
    dealsOnly,
    tradeMode,
    searchValue,
    sort,
  ]);

  const hasActiveFilters = Boolean(
    activeCategory ||
      searchValue.trim() ||
      inStockOnly ||
      dealsOnly ||
      tradeMode !== "all"
  );

  return (
    <div className="bg-white dark:bg-[#040B16] min-h-[75vh]">
      <div className="bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-100 mb-1.5">
            ArikeCollections Catalog
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white">
            {activeCategoryObj
              ? activeCategoryObj.name
              : dealsOnly
                ? "Flash Deals & Offers"
                : "Shop Curated Collection"}
          </h1>
          <p className="text-sm sm:text-base text-white/95 mt-2 max-w-2xl">
            {activeCategoryObj?.description ||
              "Explore curated fashion, bags, beauty, electronics, global imports & wholesale finds — delivered across Nigeria & worldwide."}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-[#0284C7] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search products, styles, categories..."
                className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => handleSearchChange("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleDealsChange(!dealsOnly)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                  dealsOnly
                    ? "bg-[#0284C7] text-white border-[#0284C7]"
                    : "bg-white dark:bg-[#0B172E] text-slate-800 dark:text-slate-100 border-sky-200 dark:border-slate-700 hover:border-[#0284C7]"
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                <span>On Sale</span>
              </button>

              {products.some((p) => p.market_meta?.sourcing === "china_preorder") && (
                <button
                  type="button"
                  onClick={() =>
                    setTradeMode((prev) =>
                      prev === "preorder" ? "all" : "preorder"
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                    tradeMode === "preorder"
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white dark:bg-[#0B172E] text-slate-800 dark:text-slate-100 border-sky-200 dark:border-slate-700 hover:border-[#0284C7]"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>Pre-Order</span>
                </button>
              )}

              {products.some(
                (p) =>
                  p.market_meta?.wholesale_min_qty >= 2 &&
                  Number(p.market_meta?.wholesale_price) > 0
              ) && (
                <button
                  type="button"
                  onClick={() =>
                    setTradeMode((prev) =>
                      prev === "wholesale" ? "all" : "wholesale"
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                    tradeMode === "wholesale"
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-white dark:bg-[#0B172E] text-slate-800 dark:text-slate-100 border-sky-200 dark:border-slate-700 hover:border-[#0284C7]"
                  }`}
                >
                  <Boxes className="h-3.5 w-3.5" />
                  <span>Wholesale</span>
                </button>
              )}

              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 cursor-pointer select-none px-3.5 py-2 rounded-full border border-sky-200 dark:border-slate-700 bg-white dark:bg-[#0B172E]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => handleInStockChange(e.target.checked)}
                  className="rounded border-slate-300 text-[#0284C7] focus:ring-[#0EA5E9]"
                />
                <span>In stock</span>
              </label>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-sky-200 dark:border-slate-700 bg-white dark:bg-[#0B172E] text-xs sm:text-sm max-w-full">
                <SlidersHorizontal className="h-4 w-4 text-[#0284C7] dark:text-sky-300 shrink-0" />
                <select
                  value={sort}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none cursor-pointer min-w-0 max-w-full"
                >
                  <option value="newest" className="dark:bg-[#0B172E]">
                    Newest Arrivals
                  </option>
                  <option value="price_asc" className="dark:bg-[#0B172E]">
                    Price: Low to High
                  </option>
                  <option value="price_desc" className="dark:bg-[#0B172E]">
                    Price: High to Low
                  </option>
                  <option value="rating_desc" className="dark:bg-[#0B172E]">
                    Top Rated
                  </option>
                </select>
              </div>
            </div>
          </div>

          {categories.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCategories(-1)}
                aria-label="Scroll categories left"
                className="h-9 w-9 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-[#0284C7] dark:text-sky-300 shadow-xs hover:bg-sky-50 dark:hover:bg-slate-800 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div
                ref={categoryRailRef}
                className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto py-1 no-scrollbar scroll-smooth"
              >
                <button
                  type="button"
                  onClick={() => handleCategoryChange("")}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    !activeCategory
                      ? "bg-[#0284C7] text-white shadow-xs"
                      : "bg-sky-50 dark:bg-[#0B172E] text-slate-800 dark:text-slate-100 border border-sky-200/80 dark:border-slate-800 hover:bg-sky-100"
                  }`}
                >
                  All ({products.length})
                </button>
                {categories.map((cat) => {
                  const count = countBySlug.get(cat.slug) || 0;
                  const active = activeCategory === cat.slug;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryChange(cat.slug)}
                      className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? "bg-[#0284C7] text-white shadow-xs"
                          : "bg-sky-50 dark:bg-[#0B172E] text-slate-800 dark:text-slate-100 border border-sky-200/80 dark:border-slate-800 hover:bg-sky-100"
                      }`}
                    >
                      {cat.name}
                      {count > 0 ? ` (${count})` : ""}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => scrollCategories(1)}
                aria-label="Scroll categories right"
                className="h-9 w-9 rounded-full bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-[#0284C7] dark:text-sky-300 shadow-xs hover:bg-sky-50 dark:hover:bg-slate-800 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <p>
            Showing{" "}
            <span className="font-bold text-slate-900 dark:text-white">
              {filteredProducts.length}
            </span>{" "}
            {filteredProducts.length === 1 ? "item" : "items"}
            {searchValue.trim() ? ` for "${searchValue.trim()}"` : ""}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="font-bold text-[#0284C7] dark:text-sky-300 hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-sky-300 dark:border-slate-700 bg-sky-50/40 dark:bg-[#0B172E] p-14 text-center">
            <ShoppingBag className="h-12 w-12 text-[#0EA5E9] mx-auto mb-3" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              No matching products found
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md mx-auto">
              {hasActiveFilters
                ? "Try clearing your search or choosing another category."
                : "New curated pieces are being added soon. Check back shortly or reach out to our team."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="mt-5 inline-flex items-center px-5 py-2.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold cursor-pointer"
              >
                View All Products
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
