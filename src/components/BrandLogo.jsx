import React from "react";

export function BrandLogo({ variant = "auto", compact = false }) {
  const isAlwaysLight = variant === "light";

  return (
    <div className="inline-flex items-center gap-2 sm:gap-2.5 select-none shrink-0 group">
      <div
        className={`relative flex items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-[1.03] shrink-0 overflow-hidden ${
          compact ? "h-8.5 w-8.5 sm:h-9 sm:w-9" : "h-8.5 w-8.5 sm:h-10.5 sm:w-10.5"
        } ${
          isAlwaysLight
            ? "bg-white text-[#0284C7] shadow-lg shadow-sky-950/20"
            : "bg-gradient-to-br from-[#0369A1] via-[#0284C7] to-[#0EA5E9] text-white shadow-md shadow-sky-500/30 ring-1 ring-sky-400/30"
        }`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={compact ? "h-6 w-6 sm:h-6.5 sm:w-6.5" : "h-6 w-6 sm:h-7 sm:w-7"}
          aria-hidden="true"
        >
          {/* Architectural A Left Leg & Base */}
          <path
            d="M31.5 12L15.5 50.5H23.5C26 46.5 29 44.5 33 44.5"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Architectural A Right Double-Line Leg */}
          <path
            d="M31.5 12L47.5 50.5C45 51.5 42.5 50.5 41 47.5L29 19"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interlaced Infinity Ribbon Loop */}
          <path
            d="M35.5 44.5C23 41 13.5 40.5 13.5 33.5C13.5 27.5 21 26.5 29 34C36.5 41 48 41.5 50.5 33C52.5 26 46 21 38 27"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Subtle Sky Diamond Accent */}
          <path
            d="M50.5 10L51.6 13L54.5 14L51.6 15L50.5 18L49.4 15L46.5 14L49.4 13L50.5 10Z"
            fill={isAlwaysLight ? "#0EA5E9" : "#FFFFFF"}
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-0.5 whitespace-nowrap">
          <span
            className={`font-display font-bold tracking-tight ${
              compact ? "text-lg sm:text-xl" : "text-lg sm:text-2xl"
            } ${isAlwaysLight ? "text-white" : "text-slate-900 dark:text-white"}`}
          >
            Arike
          </span>
          <span
            className={`font-bold tracking-tight ${
              compact ? "text-xs sm:text-sm" : "text-xs sm:text-base"
            } ${
              isAlwaysLight
                ? "text-sky-100"
                : "text-[#0284C7] dark:text-sky-400"
            }`}
          >
            Collections
          </span>
        </div>
        <span
          className={`hidden sm:block font-semibold uppercase mt-0.5 whitespace-nowrap ${
            compact
              ? "text-[8.5px] tracking-[0.11em]"
              : "text-[9px] tracking-[0.2em]"
          } ${
            isAlwaysLight
              ? "text-white/90"
              : "text-slate-500 dark:text-sky-200/80"
          }`}
        >
          CURATED STYLE &amp; GLOBAL TRADE
        </span>
      </div>
    </div>
  );
}
