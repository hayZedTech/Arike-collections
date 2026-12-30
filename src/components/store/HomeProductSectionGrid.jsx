"use client";

import React, { useMemo, useState } from "react";
import { SlidersHorizontal, Zap } from "lucide-react";
import { ProductCard } from "@/components/store/ProductCard";

export function HomeProductSectionGrid({
  products = [],
  variant = "light",
  showSaleToggle = false,
  gridClassName = "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6",
}) {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [sort, setSort] = useState("newest");

  const isBlue = variant === "blue";

  const sectionCategories = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      if (p.category?.slug && p.category?.name) {
        map.set(p.category.slug, p.category.name);
      }
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [products]);

  const hasSaleItems = useMemo(
    () =>
      showSaleToggle &&
      products.some(
        (p) =>
          p.is_flash_deal ||
          (p.compare_at_price && Number(p.compare_at_price) > Number(p.price))
      ),
    [products, showSaleToggle]
  );

  const filteredProducts = useMemo(() => {
    let list = products;

    if (selectedCategory) {
      list = list.filter((p) => p.category?.slug === selectedCategory);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }

    if (onSaleOnly) {
      list = list.filter(
        (p) =>
          p.is_flash_deal ||
          (p.compare_at_price && Number(p.compare_at_price) > Number(p.price))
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
  }, [products, selectedCategory, inStockOnly, onSaleOnly, sort]);

  const hasActiveFilters =
    Boolean(selectedCategory) || inStockOnly || onSaleOnly || sort !== "newest";

  function handleReset() {
    setSelectedCategory("");
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSort("newest");
  }

  return (
    <div className="space-y-5">
      {/* Compact Filter & Price Sort Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {sectionCategories.length > 1 ? (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory("")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                !selectedCategory
                  ? isBlue
                    ? "bg-white text-[#0284C7] shadow-xs"
                    : "bg-[#0284C7] text-white shadow-xs"
                  : isBlue
                    ? "bg-white/15 text-white hover:bg-white/25 border border-white/25"
                    : "bg-white dark:bg-[#0B172E] text-slate-700 dark:text-slate-200 border border-sky-200 dark:border-slate-700 hover:border-[#0284C7]"
              }`}
            >
              All ({products.length})
            </button>
            {sectionCategories.map((cat) => {
              const active = selectedCategory === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? isBlue
                        ? "bg-white text-[#0284C7] shadow-xs"
                        : "bg-[#0284C7] text-white shadow-xs"
                      : isBlue
                        ? "bg-white/15 text-white hover:bg-white/25 border border-white/25"
                        : "bg-white dark:bg-[#0B172E] text-slate-700 dark:text-slate-200 border border-sky-200 dark:border-slate-700 hover:border-[#0284C7]"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        ) : (
          <div />
        )}

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {hasSaleItems && (
            <button
              type="button"
              onClick={() => setOnSaleOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                onSaleOnly
                  ? "bg-[#0284C7] text-white border-[#0284C7]"
                  : "bg-white dark:bg-[#0B172E] text-slate-800 dark:text-slate-100 border-sky-200 dark:border-slate-700 hover:border-[#0284C7]"
              }`}
            >
              <Zap className="h-3 w-3" />
              <span>On Sale</span>
            </button>
          )}

          <label
            className={`inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer select-none px-3 py-1.5 rounded-full border transition-colors ${
              isBlue
                ? "bg-white/15 text-white border-white/25 hover:bg-white/25"
                : "bg-white dark:bg-[#0B172E] text-slate-800 dark:text-slate-100 border-sky-200 dark:border-slate-700"
            }`}
          >
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="rounded border-slate-300 text-[#0284C7] focus:ring-[#0EA5E9]"
            />
            <span>In stock</span>
          </label>

          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs ${
              isBlue
                ? "bg-white text-[#0284C7] border-white shadow-xs"
                : "bg-white dark:bg-[#0B172E] text-slate-900 dark:text-white border-sky-200 dark:border-slate-700"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="bg-transparent font-bold focus:outline-none cursor-pointer"
            >
              <option value="newest" className="text-slate-900 dark:bg-[#0B172E] dark:text-white">
                Newest
              </option>
              <option value="price_asc" className="text-slate-900 dark:bg-[#0B172E] dark:text-white">
                Price: Low to High
              </option>
              <option value="price_desc" className="text-slate-900 dark:bg-[#0B172E] dark:text-white">
                Price: High to Low
              </option>
              <option value="rating_desc" className="text-slate-900 dark:bg-[#0B172E] dark:text-white">
                Top Rated
              </option>
            </select>
          </div>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div
          className={`rounded-2xl border border-dashed p-8 text-center ${
            isBlue
              ? "border-white/35 bg-white/10 text-white"
              : "border-sky-300 dark:border-slate-700 bg-white dark:bg-[#0B172E] text-slate-700 dark:text-slate-200"
          }`}
        >
          <p className="text-sm font-semibold">
            No items match your selected filter.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className={`mt-3 inline-flex items-center px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                isBlue
                  ? "bg-white text-[#0284C7] hover:bg-sky-50"
                  : "bg-[#0284C7] text-white hover:bg-[#0369A1]"
              }`}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className={gridClassName}>
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
