"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function TablePagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 px-1 text-xs text-slate-600 dark:text-slate-300">
      <p>
        Showing{" "}
        <span className="font-bold text-[#0A2540] dark:text-white">
          {start}–{end}
        </span>{" "}
        of{" "}
        <span className="font-bold text-[#0A2540] dark:text-white">
          {totalItems}
        </span>
      </p>

      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-blue-100 dark:border-slate-700 bg-white dark:bg-[#0B172E] text-[#0A2540] dark:text-slate-100 font-semibold hover:bg-[#F4F8FF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Prev</span>
        </button>

        <span className="px-3 py-1.5 font-bold text-[#0A2540] dark:text-white">
          Page {currentPage} / {totalPages}
        </span>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-blue-100 dark:border-slate-700 bg-white dark:bg-[#0B172E] text-[#0A2540] dark:text-slate-100 font-semibold hover:bg-[#F4F8FF] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
