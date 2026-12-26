"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, User, Eye, EyeOff } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login gagal.");
        return;
      }
      router.push("/admin/menus");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F2EC] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#E6DFD1] bg-white p-8 text-[#2E331D] shadow-xl">
        <div className="text-center">
          <img
            src="/images/logo-olive.png"
            alt="Heaven Rustic Coffee"
            className="mx-auto h-20 w-auto object-contain"
          />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#B87D4B]">
            Panel Admin
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#2E331D]">
            Heaven Rustic Coffee
          </h1>
          <p className="mt-2 text-sm text-[#5E6153]">
            Masuk untuk mengelola daftar menu, kategori, foto produk, dan QR Code.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="username" className="block text-xs font-semibold text-[#2E331D]">
              Nama Pengguna
            </label>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E6153]" />
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] py-2.5 pl-10 pr-4 text-sm text-[#2E331D] placeholder:text-[#5E6153]/60 outline-none focus:border-[#B87D4B] focus:bg-white focus:ring-2 focus:ring-[#B87D4B]/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-[#2E331D]">
              Kata Sandi
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E6153]" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] py-2.5 pl-10 pr-11 text-sm text-[#2E331D] placeholder:text-[#5E6153]/60 outline-none focus:border-[#B87D4B] focus:bg-white focus:ring-2 focus:ring-[#B87D4B]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#5E6153] transition hover:bg-[#E6DFD1]/50 hover:text-[#2E331D]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-[#232915] via-[#2E331D] to-[#3C4226] py-3 text-sm font-semibold text-[#F7F3EA] shadow-sm transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs font-medium text-[#5E6153] hover:text-[#2E331D]">
            ← Kembali ke Katalog Publik
          </Link>
        </div>
      </div>
    </div>
  );
}
