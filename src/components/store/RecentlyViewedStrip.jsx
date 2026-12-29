"use client";

import React, { useEffect, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { History, ShoppingBag } from "lucide-react";
import { formatNaira } from "@/lib/utils";

const STORAGE_KEY = "arike_collections_recent_v1";
const RECENT_EVENT = "arike-recent-updated";
const EMPTY = "[]";

function subscribeRecent(callback) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => {
    if (!e.key || e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(RECENT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(RECENT_EVENT, callback);
  };
}

function getRecentSnapshot() {
  if (typeof window === "undefined") return EMPTY;
  try {
    return window.localStorage.getItem(STORAGE_KEY) || EMPTY;
  } catch {
    return EMPTY;
  }
}

function getServerSnapshot() {
  return EMPTY;
}

export function RecentlyViewedTracker({ product }) {
  useEffect(() => {
    if (!product?.id || typeof window === "undefined") return;
    try {
      const existing = JSON.parse(
        window.localStorage.getItem(STORAGE_KEY) || "[]"
      );
      const list = Array.isArray(existing) ? existing : [];
      const entry = {
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: Number(product.price),
        image: product.images?.[0]?.url || null,
      };
      const next = [entry, ...list.filter((i) => i.id !== product.id)].slice(
        0,
        6
      );
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(RECENT_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, [product]);

  return null;
}

export function RecentlyViewedStrip({ excludeId = null }) {
  const raw = useSyncExternalStore(
    subscribeRecent,
    getRecentSnapshot,
    getServerSnapshot
  );

  const items = useMemo(() => {
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((item) => item.id && item.id !== excludeId);
    } catch {
      return [];
    }
  }, [raw, excludeId]);

  if (items.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center gap-2 mb-5">
        <History className="h-4.5 w-4.5 text-[#0F4C81] dark:text-sky-300" />
        <h2 className="font-display text-2xl font-bold text-[#0A2540] dark:text-white">
          Recently Viewed
        </h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/product/${item.slug}`}
            className="group rounded-2xl border border-blue-100 dark:border-slate-800 bg-white dark:bg-[#0B172E] p-2.5 hover:border-blue-300 dark:hover:border-sky-500/40 transition-all"
          >
            <div className="relative aspect-square rounded-xl bg-[#F4F8FF] dark:bg-[#071124] overflow-hidden mb-2">
              {item.image ? (
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="180px"
                  className="object-contain p-1.5 group-hover:scale-105 transition-transform"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center text-slate-400">
                  <ShoppingBag className="h-6 w-6" />
                </div>
              )}
            </div>
            <p className="text-xs font-bold text-[#0A2540] dark:text-white truncate">
              {item.name}
            </p>
            <p className="text-xs font-extrabold text-[#0F4C81] dark:text-sky-300 mt-0.5">
              {formatNaira(item.price)}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
