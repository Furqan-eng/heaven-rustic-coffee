import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCafeSetting } from "@/lib/settings";
import { formatRupiah } from "@/lib/format";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AddToCartButton from "@/components/AddToCartButton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [setting, categories, featuredMenus] = await Promise.all([
    getCafeSetting(),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: { _count: { select: { menus: true } } },
    }),
    prisma.menu.findMany({
      where: { isFeatured: true },
      include: { category: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { id: "asc" }],
      take: 8,
    }),
  ]);

  return (
    <>
      <Navbar cafeName={setting.cafeName} logoUrl={setting.logoUrl} />

      <main className="flex-1 bg-[var(--bg-page)] text-[var(--text-main)] transition-colors duration-200">
        {/* Hero Banner — Cinematic Vertical Gradient Overlay */}
        <section className="relative overflow-hidden bg-[#1E2312] text-[#EAE0CC]">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url("${setting.heroImageUrl || "/uploads/hero-cafe.webp"}")`,
            }}
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#1E2312]/45 via-[#2B311A]/65 to-[#2E331D]/95"
            aria-hidden="true"
          />

          <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28">
            <img
              src={setting.logoUrl || "/images/logo-cream.png"}
              alt={`Logo ${setting.cafeName}`}
              className="h-28 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)] md:h-36"
            />

            <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#D4B98C]/50 bg-[#1E2312]/55 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E5C99B] backdrop-blur-sm">
              Katalog Menu Digital
            </span>

            <h1 className="mt-4 max-w-3xl font-serif text-4xl font-bold leading-tight tracking-tight text-[#F7F3EA] drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)] sm:text-6xl">
              {setting.cafeName}
            </h1>

            <p className="mt-4 max-w-xl font-serif text-lg italic text-[#F5EFE4] drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)] sm:text-xl">
              {setting.tagline}
            </p>

            <p className="mt-2 text-xs font-medium tracking-wide text-[#EAE0CC]/90 drop-shadow-sm">
              {setting.openHours}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-full bg-[#D4B98C] px-7 py-3.5 text-sm font-bold text-[#232815] shadow-lg transition hover:bg-[#EAE0CC]"
              >
                Lihat Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/tentang"
                className="inline-flex items-center gap-2 rounded-full border border-[#EAE0CC]/55 bg-[#1E2312]/40 px-6 py-3.5 text-sm font-semibold text-[#F7F3EA] backdrop-blur-sm transition hover:bg-[#1E2312]/65"
              >
                Tentang Kami
              </Link>
            </div>
          </div>
        </section>

        {/* Ringkasan 17 Kategori */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                {categories.length} Kategori Sajian
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[var(--text-main)]">
                Jelajahi Pilihan Kami
              </h2>
            </div>
            <Link
              href="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:opacity-80"
            >
              Semua Menu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="no-scrollbar mt-6 flex gap-3.5 overflow-x-auto pb-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/menu?kategori=${encodeURIComponent(cat.slug)}`}
                className="group flex min-w-[162px] shrink-0 flex-col justify-between rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md"
              >
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--accent)]">
                    {cat.group}
                  </span>
                  <h3 className="mt-0.5 font-serif text-lg font-semibold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                    {cat.name}
                  </h3>
                </div>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  {cat._count.menus} pilihan menu →
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Menu Favorit & Rekomendasi — Inverted High-Contrast Menu Cards */}
        <section className="border-t border-[var(--border-card)] bg-[var(--bg-subtle)] py-14 transition-colors duration-200">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                  <Sparkles className="h-3.5 w-3.5" /> Pilihan Terbaik
                </p>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[var(--text-main)]">
                  Menu Favorit &amp; Rekomendasi
                </h2>
              </div>
              <Link
                href="/menu"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:opacity-80"
              >
                Lihat Katalog Lengkap <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {featuredMenus.map((item) => {
                const badgeText = item.description.includes("Rekomendasi")
                  ? "Rekomendasi"
                  : "Favorit";
                return (
                  <div
                    key={item.id}
                    className="menu-card-surface group flex flex-col overflow-hidden rounded-2xl border shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <Link href={`/menu/${item.id}`} className="block">
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#2E331D]">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute left-2 top-2 flex flex-wrap gap-1 sm:left-2.5 sm:top-2.5 sm:gap-1.5">
                          <span className="rounded-full bg-[#1E2312]/85 px-2 py-0.5 text-[10px] font-medium text-[#F5EFE4] backdrop-blur-sm sm:px-2.5 sm:py-1 sm:text-[11px]">
                            {item.category.name}
                          </span>
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#D4B98C] px-2 py-0.5 text-[10px] font-bold text-[#232815] shadow-sm sm:gap-1 sm:px-2.5 sm:py-1 sm:text-[11px]">
                            <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> {badgeText}
                          </span>
                        </div>
                      </div>
                    </Link>
                    <div className="flex flex-1 flex-col p-3 sm:p-4">
                      <Link href={`/menu/${item.id}`}>
                        <h3 className="line-clamp-2 font-serif text-sm font-bold leading-snug text-[var(--menu-card-title)] transition-opacity group-hover:opacity-85 sm:text-base lg:text-lg">
                          {item.name}
                        </h3>
                      </Link>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[var(--menu-card-desc)] sm:text-xs">
                        {item.description}
                      </p>
                      <div className="mt-auto flex flex-col gap-2 border-t border-[var(--menu-card-divider)] pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:pt-3">
                        <span className="text-sm font-bold text-[var(--menu-card-price)] sm:text-[15px]">
                          {formatRupiah(item.price)}
                        </span>
                        <AddToCartButton
                          id={item.id}
                          name={item.name}
                          price={item.price}
                          imageUrl={item.imageUrl}
                          isAvailable={item.isAvailable}
                          size="sm"
                          variant="card"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer
        cafeName={setting.cafeName}
        tagline={setting.tagline}
        address={setting.address}
        openHours={setting.openHours}
        logoUrl={setting.logoUrl}
        instagramHandle={setting.instagramHandle}
      />
    </>
  );
}
