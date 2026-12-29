"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export function ThemeToggle({ className = "" }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className={`h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center border border-sky-200 dark:border-slate-700 bg-sky-50 dark:bg-slate-800 text-[#0284C7] dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0 ${className}`}
    >
      {isDark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
    </button>
  );
}
