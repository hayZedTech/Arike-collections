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
          className={compact ? "h-5.5 w-5.5 sm:h-6 sm:w-6" : "h-5.5 w-5.5 sm:h-6.5 sm:w-6.5"}
          aria-hidden="true"
        >
          {/* Tote Handle */}
          <path
            d="M23 23.5V19C23 14 27 10.5 32 10.5C37 10.5 41 14 41 19V23.5"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
          />

          {/* Structured Boutique Silhouette */}
          <path
            d="M16.5 23.5H47.5L51 49.5C51.3 52 49.4 54 46.9 54H17.1C14.6 54 12.7 52 13 49.5L16.5 23.5Z"
            fill="currentColor"
            fillOpacity={isAlwaysLight ? "0.1" : "0.16"}
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* Signature Geometric A Crest */}
          <path
            d="M24.5 46L32 29.5L39.5 46"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M27.2 41H36.8"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Atelier Diamond Sparkle */}
          <path
            d="M49.5 9.5L50.7 12.8L54 14L50.7 15.2L49.5 18.5L48.3 15.2L45 14L48.3 12.8L49.5 9.5Z"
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
