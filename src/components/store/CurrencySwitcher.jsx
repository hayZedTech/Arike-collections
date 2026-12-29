"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe2 } from "lucide-react";
import { useCurrency } from "@/context/CurrencyContext";

export function CurrencySwitcher({ compact = false, variant = "auto" }) {
  const { currency, setCurrency, enabledCurrencies, switcherEnabled } =
    useCurrency();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    function onOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!switcherEnabled || enabledCurrencies.length <= 1) {
    return null;
  }

  const activeObj =
    enabledCurrencies.find((c) => c.code === currency) || enabledCurrencies[0];

  const isTopbar = variant === "topbar";

  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Switch display currency"
        title={`Display Currency: ${activeObj.name} (Official currency is NGN ₦)`}
        className={`inline-flex items-center gap-1 rounded-full border font-bold transition-colors cursor-pointer whitespace-nowrap ${
          isTopbar
            ? "h-7 px-2.5 text-[11px] bg-white/15 hover:bg-white/25 border-white/30 text-white"
            : compact
              ? "h-9 px-2.5 text-xs border-sky-200 dark:border-slate-700 bg-sky-50 dark:bg-slate-800 text-[#0284C7] dark:text-sky-300 hover:bg-sky-100"
              : "h-9 sm:h-10 px-3 text-xs border-sky-200 dark:border-slate-700 bg-sky-50 dark:bg-slate-800 text-[#0284C7] dark:text-sky-300 hover:bg-sky-100"
        }`}
      >
        <Globe2 className="h-3.5 w-3.5 shrink-0" />
        <span>
          {activeObj.symbol} {activeObj.code}
        </span>
        <ChevronDown
          className={`h-3 w-3 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-1rem)] rounded-2xl bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 shadow-2xl overflow-hidden z-50">
          <div className="px-3.5 py-2 border-b border-sky-100 dark:border-slate-800 bg-sky-50/70 dark:bg-[#071124]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#0284C7] dark:text-sky-300">
              Shop Currency View
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-300">
              Base store currency: NGN (₦)
            </p>
          </div>

          <ul className="p-1.5 space-y-0.5 max-h-64 overflow-y-auto">
            {enabledCurrencies.map((item) => {
              const selected = item.code === currency;
              return (
                <li key={item.code}>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrency(item.code);
                      setOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      selected
                        ? "bg-sky-50 dark:bg-[#0284C7]/25 text-[#0284C7] dark:text-sky-200 font-bold"
                        : "text-slate-800 dark:text-slate-100 hover:bg-sky-50/60 dark:hover:bg-slate-800/70"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-sky-100/80 dark:bg-slate-800 text-[#0284C7] dark:text-sky-300 font-extrabold shrink-0">
                        {item.symbol}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-bold truncate">
                          {item.code}
                        </span>
                        <span className="block text-[10px] text-slate-500 dark:text-slate-300 truncate">
                          {item.name}
                        </span>
                      </span>
                    </span>
                    {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
