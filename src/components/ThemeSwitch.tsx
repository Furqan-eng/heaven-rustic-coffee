"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

export default function ThemeSwitch() {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label={isLight ? "Beralih ke Mode Gelap (Olive)" : "Beralih ke Mode Terang (Cream)"}
      title={isLight ? "Mode Terang — Klik untuk Mode Gelap" : "Mode Gelap — Klik untuk Mode Terang"}
      onClick={toggleTheme}
      className={`group relative inline-flex h-8 w-[60px] shrink-0 items-center rounded-full border p-1 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-1 ${
        isLight
          ? "border-[#D4B98C] bg-[#EAE0CC] shadow-inner"
          : "border-[#58613B] bg-[#232815] shadow-inner"
      }`}
    >
      {/* Track background icons */}
      <span
        aria-hidden="true"
        className="pointer-events-none flex w-full items-center justify-between px-1"
      >
        <Moon
          className={`h-3.5 w-3.5 transition-opacity duration-300 ${
            isLight ? "text-[#5E6153]/60 opacity-70" : "opacity-0"
          }`}
        />
        <Sun
          className={`h-3.5 w-3.5 transition-opacity duration-300 ${
            isLight ? "opacity-0" : "text-[#D4B98C]/65 opacity-80"
          }`}
        />
      </span>

      {/* Sliding thumb */}
      <span
        aria-hidden="true"
        className={`absolute left-1 flex h-6 w-6 items-center justify-center rounded-full shadow-md transition-all duration-300 ease-out ${
          isLight
            ? "translate-x-[28px] bg-[#2E331D] text-[#F7F3EA]"
            : "translate-x-0 bg-[#D4B98C] text-[#232815]"
        }`}
      >
        {isLight ? (
          <Sun className="h-3.5 w-3.5" />
        ) : (
          <Moon className="h-3.5 w-3.5" />
        )}
      </span>
    </button>
  );
}
