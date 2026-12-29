"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  LayoutGrid,
  Search,
  X,
} from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";

export function HomeCategoryDropdown({ categories = [] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  if (categories.length === 0) return null;

  const filtered = query.trim()
    ? categories.filter((c) =>
        c.name.toLowerCase().includes(query.trim().toLowerCase())
      )
    : categories;

  return (
    <section className="bg-white dark:bg-[#071124] border-y border-sky-200/80 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all shrink-0 cursor-pointer ${
              open
                ? "bg-[#0284C7] text-white shadow-sm shadow-sky-500/25"
                : "bg-sky-50 dark:bg-sky-500/15 text-[#0284C7] dark:text-sky-300 border border-sky-200 dark:border-sky-500/30 hover:bg-[#0284C7] hover:text-white"
            }`}
          >
            <LayoutGrid className="h-4 w-4 shrink-0" />
            <span>Departments</span>
            <span className="hidden sm:inline px-1.5 py-0.5 rounded-full bg-black/10 dark:bg-white/15 text-[11px]">
              {categories.length}
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                open ? "rotate-180" : ""
              }`}
            />
          </button>

          <div className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sky-50/70 dark:bg-[#0B172E] hover:bg-[#0284C7] border border-sky-200/80 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100 hover:text-white whitespace-nowrap transition-colors shrink-0"
              >
                <CategoryIcon
                  slug={cat.slug}
                  name={cat.name}
                  className="h-3.5 w-3.5 text-current shrink-0"
                />
                <span>{cat.name}</span>
              </Link>
            ))}

            <Link
              href="/categories"
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold text-[#0284C7] dark:text-sky-300 hover:underline whitespace-nowrap shrink-0"
            >
              <span>All {categories.length}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {open && (
          <div className="mt-4 pt-4 border-t border-sky-100 dark:border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-300">
                  Browse All Shopping Departments
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Pick any department to filter products immediately.
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="h-3.5 w-3.5 text-[#0284C7] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter departments..."
                  className="w-full pl-8 pr-7 py-2 rounded-full bg-sky-50/70 dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/40"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {filtered.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No department matches &quot;{query}&quot;
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
                {filtered.map((category) => (
                  <Link
                    key={category.id}
                    href={`/shop?category=${category.slug}`}
                    onClick={() => setOpen(false)}
                    className="group flex items-center gap-2.5 p-2.5 rounded-2xl border border-sky-100 dark:border-slate-800 bg-sky-50/60 dark:bg-[#0B172E] hover:border-[#0EA5E9] hover:bg-sky-50 transition-all"
                  >
                    <div className="h-9 w-9 rounded-xl bg-white dark:bg-sky-500/20 text-[#0284C7] dark:text-sky-300 flex items-center justify-center shrink-0 shadow-2xs">
                      <CategoryIcon
                        slug={category.slug}
                        name={category.name}
                        className="h-4.5 w-4.5"
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-[#0284C7] line-clamp-2 leading-tight">
                      {category.name}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
