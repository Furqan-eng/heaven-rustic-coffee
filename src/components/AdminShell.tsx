"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  UtensilsCrossed,
  Tags,
  QrCode,
  Settings,
  LogOut,
  ExternalLink,
  Menu as MenuIcon,
  X,
} from "lucide-react";
import { useState } from "react";

interface AdminShellProps {
  userName: string;
  logoUrl?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

const ADMIN_NAV = [
  { href: "/admin/menus", label: "Kelola Menu", icon: UtensilsCrossed },
  { href: "/admin/categories", label: "Kelola Kategori", icon: Tags },
  { href: "/admin/qrcode", label: "Generator QR Code", icon: QrCode },
  { href: "/admin/settings", label: "Pengaturan Web", icon: Settings },
];

export default function AdminShell({
  userName,
  logoUrl,
  title,
  subtitle,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F2EC] text-[#2E331D] md:grid md:grid-cols-[264px_1fr]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar — Bold Olive Gradient */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-gradient-to-b from-[#1E2312] via-[#2D341C] to-[#3B4425] text-[#EAE0CC] shadow-xl transition-transform md:sticky md:top-0 md:h-screen md:w-auto md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <Link href="/admin/menus" className="flex items-center gap-3">
            <img
              src={logoUrl || "/images/logo-cream.png"}
              alt="Heaven Rustic Coffee"
              className="h-10 w-auto object-contain"
            />
            <div>
              <p className="font-serif text-lg font-bold leading-none text-[#EAE0CC]">
                Heaven Rustic
              </p>
              <p className="mt-1 text-[11px] text-[#D6CEBC]">Panel Admin · {userName}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-[#D6CEBC] hover:bg-white/10 md:hidden"
            aria-label="Tutup navigasi"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 p-3.5" aria-label="Menu admin">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-[#EAE0CC] text-[#1E2312] shadow-sm"
                    : "text-[#EAE0CC]/85 hover:bg-white/10 hover:text-[#EAE0CC]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-3.5">
          <Link
            href="/menu"
            target="_blank"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-3 py-2.5 text-xs font-semibold text-[#EAE0CC] transition hover:bg-white/15"
          >
            Lihat Katalog Publik <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/35 bg-red-500/15 px-3 py-2.5 text-xs font-semibold text-red-200 transition hover:bg-red-500/25 disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? "Keluar..." : "Keluar"}
          </button>
        </div>
      </aside>

      {/* Main Content — Clean Light Workspace (#F4F2EC) */}
      <div className="flex min-w-0 flex-col bg-[#F4F2EC]">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[#E6DFD1] bg-[#F4F2EC]/95 px-4 py-4 backdrop-blur-md sm:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E6DFD1] bg-white text-[#2E331D] shadow-sm md:hidden"
            aria-label="Buka navigasi admin"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#2E331D]">{title}</h1>
            {subtitle && <p className="text-xs text-[#5E6153]">{subtitle}</p>}
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
