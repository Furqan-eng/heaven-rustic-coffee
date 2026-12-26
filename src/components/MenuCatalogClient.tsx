"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  X,
  SlidersHorizontal,
  Sparkles,
  ArrowUpRight,
  Check,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Images,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import AddToCartButton from "@/components/AddToCartButton";
import MenuImageCarousel from "@/components/MenuImageCarousel";

export interface CategoryDTO {
  id: number;
  name: string;
  slug: string;
  group: string;
  sortOrder: number;
}

export interface MenuDTO {
  id: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  categoryGroup: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  images: string[];
  isAvailable: boolean;
  isFeatured: boolean;
}

interface MenuCatalogClientProps {
  categories: CategoryDTO[];
  menus: MenuDTO[];
  initialCategory?: string;
}

type SortOption = "default" | "price-asc" | "price-desc";

function getBadgeLabel(item: MenuDTO): string | null {
  if (!item.isFeatured) return null;
  if (item.description.includes("Rekomendasi")) return "Rekomendasi";
  return "Favorit";
}

const MAIN_GROUPS = ["Makanan", "Cemilan", "Minuman"] as const;

export default function MenuCatalogClient({
  categories,
  menus,
  initialCategory = "all",
}: MenuCatalogClientProps) {
  const matchedInitial =
    initialCategory !== "all"
      ? categories.find((c) => c.slug === initialCategory)
      : undefined;

  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState<string>(
    matchedInitial ? matchedInitial.group : "all"
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    matchedInitial ? [matchedInitial.slug] : []
  );
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<MenuDTO | null>(null);
  const catScrollRef = useRef<HTMLDivElement | null>(null);

  const visibleCategories = useMemo(() => {
    if (activeGroup === "all") return categories;
    return categories.filter((c) => c.group === activeGroup);
  }, [categories, activeGroup]);

  const filteredMenus = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = menus.filter((m) => {
      if (activeGroup !== "all" && m.categoryGroup !== activeGroup) return false;
      if (selectedCategories.length > 0 && !selectedCategories.includes(m.categorySlug)) {
        return false;
      }
      if (onlyAvailable && !m.isAvailable) return false;
      if (onlyFeatured && !m.isFeatured) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.categoryName.toLowerCase().includes(q)
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [menus, search, activeGroup, selectedCategories, sortBy, onlyAvailable, onlyFeatured]);

  function handleSelectGroup(group: string) {
    setActiveGroup(group);
    setSelectedCategories([]);
    catScrollRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  }

  function toggleCategory(slug: string) {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function resetAll() {
    setSearch("");
    setActiveGroup("all");
    setSelectedCategories([]);
    setSortBy("default");
    setOnlyAvailable(false);
    setOnlyFeatured(false);
  }

  function scrollCategories(dir: "left" | "right") {
    if (!catScrollRef.current) return;
    catScrollRef.current.scrollBy({
      left: dir === "left" ? -260 : 260,
      behavior: "smooth",
    });
  }

  return (
    <div className="bg-[var(--bg-page)] transition-colors duration-200">
      {/* Sticky Search & 17-Category Horizontal Bar */}
      <div className="sticky top-[72px] z-30 border-b border-[var(--border-nav)] bg-[var(--bg-nav-alpha)] backdrop-blur-md transition-colors duration-200">
        <div className="mx-auto max-w-6xl space-y-3 px-4 py-4 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kopi, nasi ayam, cemilan, atau minuman..."
                className="w-full rounded-full border border-[var(--border-card)] bg-[var(--bg-input)] py-2.5 pl-10 pr-10 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/70 shadow-sm outline-none transition focus:border-[var(--accent)]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-main)]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Sort & Filter Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                title={
                  sortBy === "price-asc"
                    ? "Urutkan: Harga Termurah"
                    : sortBy === "price-desc"
                    ? "Urutkan: Harga Termahal"
                    : "Urutkan: Urutan Standar"
                }
                className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border shadow-sm transition ${
                  sortBy !== "default"
                    ? "border-[var(--accent)] bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)]"
                    : "border-[var(--border-card)] bg-[var(--bg-input)] text-[var(--accent)] hover:border-[var(--accent)]"
                }`}
              >
                <SlidersHorizontal className="pointer-events-none h-4 w-4" />
                {sortBy !== "default" && (
                  <span className="pointer-events-none absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-2 ring-[var(--bg-nav)]" />
                )}
                <select
                  aria-label="Urutkan harga"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                >
                  <option value="default">Urutan Standar</option>
                  <option value="price-asc">Harga Termurah</option>
                  <option value="price-desc">Harga Termahal</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => setOnlyFeatured((v) => !v)}
                aria-pressed={onlyFeatured}
                className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  onlyFeatured
                    ? "border-[var(--badge-bg)] bg-[var(--badge-bg)] text-[var(--badge-ink)]"
                    : "border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Favorit
              </button>

              <button
                type="button"
                onClick={() => setOnlyAvailable((v) => !v)}
                aria-pressed={onlyAvailable}
                className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  onlyAvailable
                    ? "border-[var(--pill-active-bg)] bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)]"
                    : "border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]"
                }`}
              >
                Hanya Tersedia
              </button>
            </div>
          </div>

          {/* Row 1: Main Group Tabs (Semua, Makanan, Cemilan, Minuman) */}
          <div
            className="grid grid-cols-4 gap-1.5 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-1"
            role="tablist"
            aria-label="Grup menu utama"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeGroup === "all"}
              onClick={() => handleSelectGroup("all")}
              className={`rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
                activeGroup === "all"
                  ? "bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)] shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              Semua <span className="hidden opacity-75 sm:inline">({menus.length})</span>
            </button>
            {MAIN_GROUPS.map((grp) => {
              const count = menus.filter((m) => m.categoryGroup === grp).length;
              const active = activeGroup === grp;
              return (
                <button
                  key={grp}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectGroup(grp)}
                  className={`rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
                    active
                      ? "bg-[var(--pill-active-bg)] text-[var(--pill-active-ink)] shadow-sm"
                      : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {grp} <span className="hidden opacity-75 sm:inline">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Row 2: Sub-Category Horizontal Scroll Bar */}
          <div className="relative flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollCategories("left")}
              aria-label="Geser sub-kategori ke kiri"
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-main)] shadow-sm hover:border-[var(--accent)] sm:inline-flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div
              ref={catScrollRef}
              className="no-scrollbar flex flex-1 flex-nowrap gap-2 overflow-x-auto scroll-smooth py-0.5"
              role="group"
              aria-label="Filter sub-kategori (bisa pilih lebih dari satu)"
            >
              <button
                type="button"
                aria-pressed={selectedCategories.length === 0}
                onClick={() => setSelectedCategories([])}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                  selectedCategories.length === 0
                    ? "bg-[var(--badge-bg)] text-[var(--badge-ink)] shadow-sm"
                    : "border border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]"
                }`}
              >
                {activeGroup === "all" ? "Semua Kategori" : `Semua ${activeGroup}`}
              </button>
              {visibleCategories.map((cat) => {
                const count = menus.filter((m) => m.categorySlug === cat.slug).length;
                const active = selectedCategories.includes(cat.slug);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleCategory(cat.slug)}
                    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                      active
                        ? "bg-[var(--badge-bg)] text-[var(--badge-ink)] shadow-sm"
                        : "border border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                    <span>
                      {cat.name} ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollCategories("right")}
              aria-label="Geser sub-kategori ke kanan"
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-main)] shadow-sm hover:border-[var(--accent)] sm:inline-flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Area */}
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              Menampilkan <strong className="text-[var(--text-main)]">{filteredMenus.length}</strong>{" "}
              menu
            </span>
            {selectedCategories.length > 0 && (
              <>
                <span className="rounded-full bg-[var(--bg-card)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)] border border-[var(--border-card)]">
                  {selectedCategories.length} sub-kategori dipilih
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCategories([])}
                  className="text-[11px] font-semibold text-[var(--accent)] underline-offset-2 hover:underline"
                >
                  Hapus pilihan
                </button>
              </>
            )}
          </div>
          <span>Pilih menu &amp; tekan Tambah untuk pesan melalui WhatsApp</span>
        </div>

        {filteredMenus.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[var(--border-card)] bg-[var(--bg-card)] px-6 py-16 text-center shadow-sm">
            <p className="font-serif text-2xl font-bold text-[var(--text-main)]">
              Menu tidak ditemukan
            </p>
            <p className="mt-2 text-sm text-[var(--text-muted)]">
              Coba gunakan kata kunci lain atau ubah filter kategori yang aktif.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-5 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 text-sm font-bold text-[var(--btn-primary-ink)] hover:bg-[var(--btn-primary-hover)]"
            >
              Atur Ulang Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {filteredMenus.map((item) => {
              const badge = getBadgeLabel(item);
              return (
                <article
                  key={item.id}
                  onClick={() => setSelectedMenu(item)}
                  className={`menu-card-surface group flex cursor-pointer flex-col overflow-hidden rounded-2xl border shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${
                    !item.isAvailable ? "opacity-75" : ""
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#2E331D]">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      loading="lazy"
                      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                        !item.isAvailable ? "grayscale" : ""
                      }`}
                    />
                    <div className="absolute left-2 top-2 flex flex-wrap gap-1 sm:left-2.5 sm:top-2.5 sm:gap-1.5">
                      <span className="rounded-full bg-[#1E2312]/85 px-2 py-0.5 text-[10px] font-medium text-[#F5EFE4] backdrop-blur-sm sm:px-2.5 sm:py-1 sm:text-[11px]">
                        {item.categoryName}
                      </span>
                      {badge && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-[#D4B98C] px-2 py-0.5 text-[10px] font-bold text-[#232815] shadow-sm sm:gap-1 sm:px-2.5 sm:py-1 sm:text-[11px]">
                          <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" /> {badge}
                        </span>
                      )}
                    </div>
                    {item.images.length > 1 && (
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#1E2312]/80 px-2 py-0.5 text-[10px] font-semibold text-[#F5EFE4] backdrop-blur-sm">
                        <Images className="h-3 w-3" /> {item.images.length}
                      </span>
                    )}
                    {!item.isAvailable && (
                      <div className="absolute inset-x-0 bottom-0 bg-[#1E2312]/90 py-1 text-center text-[10px] font-semibold uppercase tracking-wider text-[#F5EFE4] sm:py-1.5 sm:text-xs">
                        Sedang Habis
                      </div>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-3 sm:p-4">
                    <h2 className="line-clamp-2 font-serif text-sm font-bold leading-snug text-[var(--menu-card-title)] transition-opacity group-hover:opacity-85 sm:text-base lg:text-lg">
                      {item.name}
                    </h2>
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
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Product Detail Modal — Dual Theme Aware */}
      {selectedMenu && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setSelectedMenu(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-modal-title"
        >
          <div
            className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedMenu(null)}
              aria-label="Tutup detail menu"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-nav)] text-[var(--text-main)] shadow-md hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              <X className="h-5 w-5" />
            </button>

            <MenuImageCarousel
              images={selectedMenu.images}
              alt={selectedMenu.name}
              grayscale={!selectedMenu.isAvailable}
              showThumbnails
              className="aspect-[4/3]"
            />

            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-main)]">
                  {selectedMenu.categoryName}
                </span>
                {getBadgeLabel(selectedMenu) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--badge-bg)] px-3 py-1 text-xs font-bold text-[var(--badge-ink)]">
                    <Sparkles className="h-3 w-3" /> {getBadgeLabel(selectedMenu)}
                  </span>
                )}
                {selectedMenu.isAvailable ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Tersedia
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/15 px-3 py-1 text-xs font-semibold text-red-400">
                    <XCircle className="h-3.5 w-3.5" /> Sedang Habis
                  </span>
                )}
              </div>

              <h3
                id="detail-modal-title"
                className="mt-3 font-serif text-3xl font-bold text-[var(--text-main)]"
              >
                {selectedMenu.name}
              </h3>

              <p className="mt-2 text-2xl font-bold text-[var(--accent)]">
                {formatRupiah(selectedMenu.price)}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
                {selectedMenu.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-card)] pt-4">
                <AddToCartButton
                  id={selectedMenu.id}
                  name={selectedMenu.name}
                  price={selectedMenu.price}
                  imageUrl={selectedMenu.imageUrl}
                  isAvailable={selectedMenu.isAvailable}
                  size="md"
                />
                <Link
                  href={`/menu/${selectedMenu.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                >
                  Lihat Halaman Penuh <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
