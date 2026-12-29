import React from "react";

export function BrandLogo({ variant = "auto", compact = false }) {
  const isAlwaysLight = variant === "light";

  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <div
        className={`relative flex items-center justify-center rounded-2xl transition-transform shrink-0 ${
          compact ? "h-8 w-8 sm:h-9 sm:w-9" : "h-9 w-9 sm:h-10.5 sm:w-10.5"
        } ${
          isAlwaysLight
            ? "bg-white text-[#0F4C81] shadow-md shadow-black/15"
            : "bg-gradient-to-br from-[#093258] via-[#0F4C81] to-[#1D4ED8] text-white shadow-md shadow-blue-900/20 ring-1 ring-blue-100 dark:ring-sky-400/30"
        }`}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={compact ? "h-5 w-5" : "h-5.5 w-5.5 sm:h-6 sm:w-6"}
          aria-hidden="true"
        >
          {/* Architectural Diamond Boutique Crest */}
          <path
            d="M18 3.5L31.5 17.5L18 32.5L4.5 17.5L18 3.5Z"
            stroke="currentColor"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
          {/* Stylized A */}
          <path
            d="M11 24.5L16 11.5L21 24.5"
            stroke="currentColor"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12.8 20.4H19.2"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Subtle C Sweep */}
          <path
            d="M26 14.5C24.8 13.1 22.8 13.3 22 15.2C21.2 17.2 21.4 20.2 22.5 22.1C23.5 23.7 25.3 23.7 26.5 22.3"
            stroke={isAlwaysLight ? "#0EA5E9" : "#7DD3FC"}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-0.5">
          <span
            className={`font-display font-bold tracking-tight ${
              compact ? "text-xl sm:text-2xl" : "text-xl sm:text-2xl"
            } ${isAlwaysLight ? "text-white" : "text-[#0A2540] dark:text-white"}`}
          >
            Arike
          </span>
          <span
            className={`font-bold tracking-tight ${
              compact ? "text-sm sm:text-base" : "text-sm sm:text-base"
            } ${
              isAlwaysLight
                ? "text-sky-200"
                : "text-[#0F4C81] dark:text-sky-300"
            }`}
          >
            Collections
          </span>
        </div>
        <span
          className={`text-[9px] font-semibold tracking-[0.22em] uppercase mt-0.5 ${
            isAlwaysLight
              ? "text-white/85"
              : "text-slate-500 dark:text-sky-200/80"
          }`}
        >
          CURATED STYLE &amp; LIVING
        </span>
      </div>
    </div>
  );
}
