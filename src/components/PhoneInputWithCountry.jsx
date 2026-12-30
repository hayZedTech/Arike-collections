"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";

export const PHONE_COUNTRIES = [
  { code: "NG", name: "Nigeria", dial: "+234", flag: "🇳🇬" },
  { code: "LY", name: "Libya", dial: "+218", flag: "🇱🇾" },
  { code: "GB", name: "United Kingdom", dial: "+44", flag: "🇬🇧" },
  { code: "US", name: "United States", dial: "+1", flag: "🇺🇸" },
  { code: "CA", name: "Canada", dial: "+1", flag: "🇨🇦" },
  { code: "GH", name: "Ghana", dial: "+233", flag: "🇬🇭" },
  { code: "ZA", name: "South Africa", dial: "+27", flag: "🇿🇦" },
  { code: "KE", name: "Kenya", dial: "+254", flag: "🇰🇪" },
  { code: "AE", name: "United Arab Emirates", dial: "+971", flag: "🇦🇪" },
  { code: "SA", name: "Saudi Arabia", dial: "+966", flag: "🇸🇦" },
  { code: "CN", name: "China", dial: "+86", flag: "🇨🇳" },
  { code: "TR", name: "Turkey", dial: "+90", flag: "🇹🇷" },
  { code: "EG", name: "Egypt", dial: "+20", flag: "🇪🇬" },
  { code: "MA", name: "Morocco", dial: "+212", flag: "🇲🇦" },
  { code: "TN", name: "Tunisia", dial: "+216", flag: "🇹🇳" },
  { code: "DZ", name: "Algeria", dial: "+213", flag: "🇩🇿" },
  { code: "CM", name: "Cameroon", dial: "+237", flag: "🇨🇲" },
  { code: "BJ", name: "Benin", dial: "+229", flag: "🇧🇯" },
  { code: "TG", name: "Togo", dial: "+228", flag: "🇹🇬" },
  { code: "NE", name: "Niger", dial: "+227", flag: "🇳🇪" },
  { code: "SN", name: "Senegal", dial: "+221", flag: "🇸🇳" },
  { code: "CI", name: "Côte d'Ivoire", dial: "+225", flag: "🇨🇮" },
  { code: "ET", name: "Ethiopia", dial: "+251", flag: "🇪🇹" },
  { code: "TZ", name: "Tanzania", dial: "+255", flag: "🇹🇿" },
  { code: "UG", name: "Uganda", dial: "+256", flag: "🇺🇬" },
  { code: "RW", name: "Rwanda", dial: "+250", flag: "🇷🇼" },
  { code: "DE", name: "Germany", dial: "+49", flag: "🇩🇪" },
  { code: "FR", name: "France", dial: "+33", flag: "🇫🇷" },
  { code: "IT", name: "Italy", dial: "+39", flag: "🇮🇹" },
  { code: "ES", name: "Spain", dial: "+34", flag: "🇪🇸" },
  { code: "NL", name: "Netherlands", dial: "+31", flag: "🇳🇱" },
  { code: "BE", name: "Belgium", dial: "+32", flag: "🇧🇪" },
  { code: "CH", name: "Switzerland", dial: "+41", flag: "🇨🇭" },
  { code: "SE", name: "Sweden", dial: "+46", flag: "🇸🇪" },
  { code: "IE", name: "Ireland", dial: "+353", flag: "🇮🇪" },
  { code: "IN", name: "India", dial: "+91", flag: "🇮🇳" },
  { code: "PK", name: "Pakistan", dial: "+92", flag: "🇵🇰" },
  { code: "BD", name: "Bangladesh", dial: "+880", flag: "🇧🇩" },
  { code: "MY", name: "Malaysia", dial: "+60", flag: "🇲🇾" },
  { code: "SG", name: "Singapore", dial: "+65", flag: "🇸🇬" },
  { code: "AU", name: "Australia", dial: "+61", flag: "🇦🇺" },
  { code: "BR", name: "Brazil", dial: "+55", flag: "🇧🇷" },
  { code: "QA", name: "Qatar", dial: "+974", flag: "🇶🇦" },
  { code: "KW", name: "Kuwait", dial: "+965", flag: "🇰🇼" },
  { code: "BH", name: "Bahrain", dial: "+973", flag: "🇧🇭" },
  { code: "OM", name: "Oman", dial: "+968", flag: "🇴🇲" },
];

const SORTED_BY_DIAL_LENGTH = [...PHONE_COUNTRIES].sort(
  (a, b) => b.dial.length - a.dial.length
);

function parsePhoneValue(rawValue, defaultCountryCode = "NG") {
  const defaultCountry =
    PHONE_COUNTRIES.find((c) => c.code === defaultCountryCode) ||
    PHONE_COUNTRIES[0];
  const str = String(rawValue || "").trim();
  if (!str) {
    return { country: defaultCountry, localNumber: "" };
  }

  const compact = str.replace(/[\s()-]/g, "");
  if (compact.startsWith("+")) {
    const matched = SORTED_BY_DIAL_LENGTH.find((c) =>
      compact.startsWith(c.dial)
    );
    if (matched) {
      return {
        country: matched,
        localNumber: compact.slice(matched.dial.length),
      };
    }
  }

  return { country: defaultCountry, localNumber: str };
}

function buildFullPhone(dial, localInput) {
  const digitsOnly = String(localInput || "").replace(/\D/g, "");
  if (!digitsOnly) return "";
  const dialDigits = dial.replace(/\D/g, "");
  let cleanLocal = digitsOnly;
  if (cleanLocal.startsWith(dialDigits) && cleanLocal.length > dialDigits.length + 5) {
    cleanLocal = cleanLocal.slice(dialDigits.length);
  }
  cleanLocal = cleanLocal.replace(/^0+/, "");
  if (!cleanLocal) return "";
  return `${dial}${cleanLocal}`;
}

export function PhoneInputWithCountry({
  value = "",
  onChange,
  required = false,
  placeholder = "901 515 1503",
  defaultCountryCode = "NG",
  className = "",
}) {
  const initialParsed = parsePhoneValue(value, defaultCountryCode);
  const [selectedCode, setSelectedCode] = useState(initialParsed.country.code);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);
  const searchRef = useRef(null);

  const parsedFromValue = parsePhoneValue(value, selectedCode);
  const activeCountry =
    String(value || "").trim().startsWith("+")
      ? parsedFromValue.country
      : PHONE_COUNTRIES.find((c) => c.code === selectedCode) ||
        PHONE_COUNTRIES[0];
  const displayLocalNumber = parsedFromValue.localNumber;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => searchRef.current?.focus(), 20);
    return () => clearTimeout(timer);
  }, [open]);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PHONE_COUNTRIES;
    return PHONE_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dial.includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [query]);

  function toggleDropdown() {
    setOpen((prev) => {
      if (prev) setQuery("");
      return !prev;
    });
  }

  function handleCountrySelect(country) {
    setSelectedCode(country.code);
    setOpen(false);
    setQuery("");
    const nextVal = buildFullPhone(country.dial, displayLocalNumber);
    onChange?.(nextVal);
  }

  function handleLocalChange(e) {
    const nextLocal = e.target.value;
    const nextVal = buildFullPhone(activeCountry.dial, nextLocal);
    onChange?.(nextVal);
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="flex items-stretch rounded-xl bg-sky-50/40 dark:bg-[#071124] border border-sky-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-[#0EA5E9]/30 focus-within:border-[#0284C7] overflow-hidden">
        <button
          type="button"
          onClick={toggleDropdown}
          aria-label="Select country dialing code"
          aria-expanded={open}
          className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-sky-50/80 dark:bg-slate-800/70 border-r border-sky-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-800 dark:text-white hover:bg-sky-100/70 dark:hover:bg-slate-800 shrink-0 cursor-pointer transition-colors"
        >
          <span className="text-base leading-none">{activeCountry.flag}</span>
          <span className="tabular-nums">{activeCountry.dial}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-slate-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        <input
          type="tel"
          required={required}
          value={displayLocalNumber}
          onChange={handleLocalChange}
          placeholder={placeholder}
          className="w-full min-w-0 px-3.5 py-2.5 bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 text-sm focus:outline-none"
        />
      </div>

      {open && (
        <div className="absolute left-0 top-full mt-1.5 z-50 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-[#0B172E] border border-sky-200 dark:border-slate-700 shadow-xl overflow-hidden">
          <div className="p-2 border-b border-sky-100 dark:border-slate-800">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country or code..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-sky-50/50 dark:bg-[#071124] border border-sky-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7]"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-sky-50 dark:divide-slate-800/60">
            {filteredCountries.length === 0 ? (
              <p className="px-3 py-4 text-xs text-center text-slate-500 dark:text-slate-400">
                No matching country found.
              </p>
            ) : (
              filteredCountries.map((country) => {
                const isSelected = country.code === activeCountry.code;
                return (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => handleCountrySelect(country)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-sky-50 dark:bg-[#0284C7]/20 text-[#0284C7] dark:text-sky-200 font-bold"
                        : "text-slate-700 dark:text-slate-200 hover:bg-sky-50/60 dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="text-base leading-none shrink-0">
                        {country.flag}
                      </span>
                      <span className="truncate">{country.name}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0 tabular-nums font-semibold text-slate-500 dark:text-slate-400">
                      <span>{country.dial}</span>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-[#0284C7]" />
                      )}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
