"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useTheme } from "@/context/ThemeContext";
import ThemeSwitch from "@/components/ThemeSwitch";

interface NavbarProps {
  cafeName: string;
  logoUrl?: string;
}

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/menu", label: "Menu" },
  { href: "/tentang", label: "Tentang Kami" },
];

export default function Navbar({ cafeName, logoUrl }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { totalItems, openDrawer } = useCart();
  const { theme } = useTheme();

  const isLight = theme === "light";
  const logoSrc = logoUrl || "/images/logo-cream.png";

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-nav)] bg-[var(--bg-nav-alpha)] backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Logo: Frameless di Mode Gelap, Bulat Sempurna Hijau Alpukat (#3C4226) di Mode Terang */}
        <Link href="/" className="flex items-center gap-3 group">
          <span
            className={
              isLight
                ? "flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#3C4226] p-1.5 shadow-sm ring-1 ring-[#2E331D]/20 transition-all duration-200 group-hover:scale-105"
                : "flex h-11 shrink-0 items-center justify-center transition-all duration-200 group-hover:scale-105"
            }
          >
            <img
              src={logoSrc}
              alt={`Logo ${cafeName}`}
              className={
                isLight
                  ? "h-full w-full object-contain"
                  : "h-11 w-auto object-contain"
              }
            />
          </span>
          <span className="font-serif text-lg font-bold tracking-tight text-[var(--text-main)] sm:text-xl">
            {cafeName}
          </span>
        </Link>

        {/* Desktop Nav + Theme Toggle + Cart */}
        <div className="hidden items-center gap-2 sm:flex">
          <nav className="flex items-center gap-1" aria-label="Navigasi utama">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)] font-semibold shadow-sm"
                      : "text-[var(--text-main)] hover:bg-[var(--bg-card)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Modern Theme Toggle Switch */}
          <ThemeSwitch />

          {/* Cart Button */}
          <button
            type="button"
            onClick={openDrawer}
            aria-label="Buka keranjang pesanan"
            className="relative inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] shadow-sm transition hover:border-[var(--accent)]"
          >
            <ShoppingBag className="h-4 w-4 text-[var(--accent)]" />
            <span>Keranjang</span>
            {totalItems > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--accent)] px-1.5 text-[11px] font-bold text-[var(--accent-ink)]">
                {totalItems}
              </span>
            )}
          </button>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 sm:hidden">
          <ThemeSwitch />

          <button
            type="button"
            onClick={openDrawer}
            aria-label="Buka keranjang pesanan"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-main)]"
          >
            <ShoppingBag className="h-4 w-4 text-[var(--accent)]" />
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-[var(--accent-ink)]">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-main)]"
            aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <nav
          className="border-t border-[var(--border-nav)] bg-[var(--bg-nav)] px-4 py-3 sm:hidden"
          aria-label="Navigasi mobile"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)] font-semibold"
                      : "text-[var(--text-main)] hover:bg-[var(--bg-card)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
