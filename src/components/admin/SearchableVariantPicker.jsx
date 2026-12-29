"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Plus, Search, Sparkles, X } from "lucide-react";
import {
  COLOR_PRESETS,
  getColorSwatch,
  SIZE_PRESET_GROUPS,
  SIZE_QUICK_BUNDLES,
} from "@/lib/utils";

export function SearchableVariantPicker({
  mode = "sizes",
  values = [],
  onChange,
  label,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const isColorMode = mode === "colors";

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 20);

    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function toggleValue(item) {
    const exists = values.some((v) => v.toLowerCase() === item.toLowerCase());
    if (exists) {
      onChange(values.filter((v) => v.toLowerCase() !== item.toLowerCase()));
    } else {
      onChange([...values, item]);
    }
  }

  function addManual(raw) {
    const tokens = String(raw || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;

    const merged = [...values];
    for (const token of tokens) {
      if (!merged.some((v) => v.toLowerCase() === token.toLowerCase())) {
        merged.push(token);
      }
    }
    onChange(merged);
    setQuery("");
  }

  function applyQuickBundle(bundleValues) {
    const merged = [...values];
    for (const val of bundleValues) {
      if (!merged.some((v) => v.toLowerCase() === val.toLowerCase())) {
        merged.push(val);
      }
    }
    onChange(merged);
  }

  const normalizedQuery = query.trim().toLowerCase();

  const filteredColors = useMemo(() => {
    if (!normalizedQuery) return COLOR_PRESETS;
    return COLOR_PRESETS.filter((c) =>
      c.name.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredSizeGroups = useMemo(() => {
    if (!normalizedQuery) return SIZE_PRESET_GROUPS;
    return SIZE_PRESET_GROUPS.map((grp) => ({
      ...grp,
      items: grp.items.filter(
        (item) =>
          item.toLowerCase().includes(normalizedQuery) ||
          grp.group.toLowerCase().includes(normalizedQuery)
      ),
    })).filter((grp) => grp.items.length > 0);
  }, [normalizedQuery]);

  const exactPresetMatch = useMemo(() => {
    if (!normalizedQuery) return true;
    if (isColorMode) {
      return COLOR_PRESETS.some(
        (c) => c.name.toLowerCase() === normalizedQuery
      );
    }
    return SIZE_PRESET_GROUPS.some((grp) =>
      grp.items.some((item) => item.toLowerCase() === normalizedQuery)
    );
  }, [isColorMode, normalizedQuery]);

  return (
    <div ref={containerRef} className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-100">
          {label}{" "}
          <span className="text-xs font-normal text-slate-400">(Optional)</span>
        </label>
        {values.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[11px] font-semibold text-rose-500 hover:underline cursor-pointer"
          >
            Clear ({values.length})
          </button>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-sky-200 dark:border-slate-700 bg-white dark:bg-[#071124] text-left text-xs sm:text-sm flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7] cursor-pointer"
        >
          <span className="text-slate-600 dark:text-slate-200 truncate">
            {values.length > 0
              ? `${values.length} ${isColorMode ? "color" : "size"}${values.length > 1 ? "s" : ""} selected`
              : isColorMode
                ? "Pick colors or add custom..."
                : "Pick sizes or add custom..."}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-slate-400 shrink-0 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {open && (
          <div className="absolute left-0 right-0 mt-1.5 z-50 rounded-2xl bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="p-2.5 border-b border-sky-100 dark:border-slate-800 bg-sky-50/60 dark:bg-[#071124] space-y-2">
              <div className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addManual(query);
                      }
                    }}
                    placeholder={
                      isColorMode
                        ? "Search or type custom color..."
                        : "Search or type custom size..."
                    }
                    className="w-full pl-8 pr-7 py-2 rounded-xl bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 focus:border-[#0284C7]"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {query.trim() && (
                  <button
                    type="button"
                    onClick={() => addManual(query)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                )}
              </div>

              {!isColorMode && !query.trim() && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {SIZE_QUICK_BUNDLES.map((bundle) => (
                    <button
                      key={bundle.label}
                      type="button"
                      onClick={() => applyQuickBundle(bundle.values)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 dark:bg-[#0284C7]/20 hover:bg-[#0284C7] text-[#0284C7] dark:text-sky-200 hover:text-white text-[10px] font-bold transition-colors cursor-pointer"
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      <span>+ {bundle.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="max-h-60 overflow-y-auto p-3 space-y-3">
              {query.trim() && !exactPresetMatch && (
                <button
                  type="button"
                  onClick={() => addManual(query)}
                  className="w-full px-3 py-2 rounded-xl bg-sky-50 dark:bg-[#0284C7]/20 text-[#0284C7] dark:text-sky-200 text-xs font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>
                    Add custom {isColorMode ? "color" : "size"}: &quot;
                    {query.trim()}&quot;
                  </span>
                </button>
              )}

              {isColorMode ? (
                <div className="grid grid-cols-2 gap-1.5">
                  {filteredColors.map((color) => {
                    const selected = values.some(
                      (v) => v.toLowerCase() === color.name.toLowerCase()
                    );
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => toggleValue(color.name)}
                        className={`px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 border transition-all cursor-pointer ${
                          selected
                            ? "bg-sky-50 dark:bg-[#0284C7]/25 border-[#0284C7] text-[#0284C7] dark:text-sky-200"
                            : "bg-white dark:bg-[#071124] border-sky-100 dark:border-slate-700 text-slate-700 dark:text-slate-100 hover:border-sky-300"
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-4 w-4 rounded-full border border-black/15 shrink-0"
                            style={{ background: color.hex }}
                          />
                          <span className="truncate">{color.name}</span>
                        </span>
                        {selected && (
                          <Check className="h-3.5 w-3.5 text-[#0284C7] dark:text-sky-300 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                filteredSizeGroups.map((group) => (
                  <div key={group.group} className="space-y-1.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
                      {group.group}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => {
                        const selected = values.some(
                          (v) => v.toLowerCase() === item.toLowerCase()
                        );
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleValue(item)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                              selected
                                ? "bg-[#0284C7] border-[#0284C7] text-white"
                                : "bg-white dark:bg-[#071124] border-sky-100 dark:border-slate-700 text-slate-700 dark:text-slate-100 hover:border-[#0284C7]"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="px-3 py-2 border-t border-sky-100 dark:border-slate-800 bg-sky-50/50 dark:bg-[#071124] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-300">
              <span>Separate multiple entries with commas</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="font-bold text-[#0284C7] dark:text-sky-300 hover:underline cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {values.map((val) => (
            <span
              key={val}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-[#0284C7]/20 text-[#0284C7] dark:text-sky-200 text-xs font-semibold border border-sky-200 dark:border-sky-500/30"
            >
              {isColorMode && (
                <span
                  className="h-3 w-3 rounded-full border border-black/15 shrink-0"
                  style={{ background: getColorSwatch(val) }}
                />
              )}
              <span>{val}</span>
              <button
                type="button"
                onClick={() => toggleValue(val)}
                className="hover:text-rose-500 cursor-pointer"
                aria-label={`Remove ${val}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
