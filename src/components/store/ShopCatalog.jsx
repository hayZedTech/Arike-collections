"use client";

import React, { useMemo, useState } from "react";
import {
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
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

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
    setMinPrice("");
    setMaxPrice("");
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

    const minVal = minPrice ? Number(minPrice) : null;
    const maxVal = maxPrice ? Number(maxPrice) : null;
    if (minVal !== null && !Number.isNaN(minVal) && minVal > 0) {
      list = list.filter((p) => Number(p.price) >= minVal);
    }
    if (maxVal !== null && !Number.isNaN(maxVal) && maxVal > 0) {
      list = list.filter((p) => Number(p.price) <= maxVal);
    }

    const q = searchValue.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.category?.name && p.category.name.toLowerCase().includes(q))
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
    minPrice,
    maxPrice,
    searchValue,
    sort,
  ]);

  const hasActiveFilters = Boolean(
    activeCategory ||
      searchValue.trim() ||
      inStockOnly ||
      dealsOnly ||
      minPrice ||
      maxPrice
  );

  return (
    <div className="bg-white dark:bg-[#050C1A] min-h-[75vh]">
      {/* Airy White & Ice-Blue Editorial Header Banner */}
      <div className="bg-gradient-to-br from-[#F4F8FF] via-white to-[#E8F1FF] dark:from-[#061126] dark:via-[#081733] dark:to-[#0C214A] border-b border-blue-100 dark:border-slate-800 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0F4C81] dark:text-sky-300 mb-1.5">
            ArikeCollections Catalog
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#0A2540] dark:text-white">
            {activeCategoryObj
              ? activeCategoryObj.name
              : dealsOnly
                ? "Flash Deals & Special Offers"
                : "Shop Curated Collection"}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
            {activeCategoryObj?.description ||
              "Explore curated fashion, statement accessories, beauty essentials, and smart lifestyle picks with reliable nationwide delivery."}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div className="space-y-4">
          {/* Search + Controls Row */}
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 text-slate-400 dark:text-slate-300 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search products, styles, categories..."
                className="w-full pl-10 pr-9 py-2.5 rounded-full bg-[#F8FBFF] dark:bg-[#0B172E] border border-blue-100 dark:border-slate-700 text-[#0A2540] dark:text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30 focus:border-[#0F4C81]"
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
              {/* Price Min / Max */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-blue-100 dark:border-slate-700 bg-[#F8FBFF] dark:bg-[#0B172E] text-xs">
                <span className="font-semibold text-slate-500 dark:text-slate-300">
                  ₦
                </span>
                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min"
                  className="w-16 bg-transparent text-[#0A2540] dark:text-white placeholder:text-slate-400 focus:outline-none font-semibold"
                />
                <span className="text-slate-400">–</span>
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max"
                  className="w-16 bg-transparent text-[#0A2540] dark:text-white placeholder:text-slate-400 focus:outline-none font-semibold"
                />
              </div>

              <button
                type="button"
                onClick={() => handleDealsChange(!dealsOnly)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                  dealsOnly
                    ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                    : "bg-[#F8FBFF] dark:bg-[#0B172E] text-[#0A2540] dark:text-slate-100 border-blue-100 dark:border-slate-700 hover:border-[#0F4C81]"
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                <span>On Sale</span>
              </button>

              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0A2540] dark:text-slate-100 cursor-pointer select-none px-3.5 py-2 rounded-full border border-blue-100 dark:border-slate-700 bg-[#F8FBFF] dark:bg-[#0B172E]">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => handleInStockChange(e.target.checked)}
                  className="rounded border-slate-300 text-[#0F4C81] focus:ring-[#1D4ED8]"
                />
                <span>In stock</span>
              </label>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-blue-100 dark:border-slate-700 bg-[#F8FBFF] dark:bg-[#0B172E] text-xs sm:text-sm">
                <SlidersHorizontal className="h-4 w-4 text-[#0F4C81] dark:text-sky-300" />
                <select
                  value={sort}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className="bg-transparent font-semibold text-[#0A2540] dark:text-white focus:outline-none cursor-pointer"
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

          {/* Category Pills */}
          {categories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                type="button"
                onClick={() => handleCategoryChange("")}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  !activeCategory
                    ? "bg-[#0F4C81] dark:bg-[#1D4ED8] text-white shadow-xs"
                    : "bg-[#F4F8FF] dark:bg-[#0B172E] text-[#0A2540] dark:text-slate-100 border border-blue-100/80 dark:border-slate-800 hover:bg-[#E0EEFF]"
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
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? "bg-[#0F4C81] dark:bg-[#1D4ED8] text-white shadow-xs"
                        : "bg-[#F4F8FF] dark:bg-[#0B172E] text-[#0A2540] dark:text-slate-100 border border-blue-100/80 dark:border-slate-800 hover:bg-[#E0EEFF]"
                    }`}
                  >
                    {cat.name}
                    {count > 0 ? ` (${count})` : ""}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <p>
            Showing{" "}
            <span className="font-bold text-[#0A2540] dark:text-white">
              {filteredProducts.length}
            </span>{" "}
            {filteredProducts.length === 1 ? "piece" : "pieces"}
            {searchValue.trim() ? ` for "${searchValue.trim()}"` : ""}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="font-semibold text-[#0F4C81] dark:text-sky-300 hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-blue-200 dark:border-slate-700 bg-[#F8FBFF] dark:bg-[#0B172E] p-14 text-center">
            <ShoppingBag className="h-12 w-12 text-[#0F4C81]/50 dark:text-slate-500 mx-auto mb-3" />
            <h2 className="text-lg font-bold text-[#0A2540] dark:text-white">
              No matching pieces found
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-md mx-auto">
              {hasActiveFilters
                ? "Try adjusting your price range, search query, or department filter."
                : "Products added in the ArikeCollections Admin Dashboard will appear here automatically."}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="mt-5 inline-flex items-center px-5 py-2.5 rounded-full bg-[#0F4C81] dark:bg-[#1D4ED8] hover:bg-[#093258] text-white text-sm font-semibold cursor-pointer"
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
