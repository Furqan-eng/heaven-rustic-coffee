"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, Upload, X, Sparkles, Search, Star, Images } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { parseMenuImages } from "@/lib/images";
import { swalSuccess, swalError, swalConfirmDelete } from "@/lib/swal";

interface CategoryOption {
  id: number;
  name: string;
}

interface AdminMenuRow {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
  images: string[];
  isAvailable: boolean;
  isFeatured: boolean;
}

interface AdminMenusClientProps {
  initialMenus: AdminMenuRow[];
  categories: CategoryOption[];
}

const EMPTY_FORM = {
  name: "",
  categoryId: 0,
  price: "",
  description: "",
  images: ["/uploads/cappuccino.svg"] as string[],
  isAvailable: true,
  isFeatured: false,
};

export default function AdminMenusClient({
  initialMenus,
  categories,
}: AdminMenusClientProps) {
  const [menus, setMenus] = useState<AdminMenuRow[]>(initialMenus);
  const [query, setQuery] = useState("");
  const [catFilter, setCatFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const availableCount = menus.filter((m) => m.isAvailable).length;
  const featuredCount = menus.filter((m) => m.isFeatured).length;

  const visibleMenus = menus.filter((m) => {
    if (catFilter !== "all" && String(m.categoryId) !== catFilter) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return m.name.toLowerCase().includes(q) || m.categoryName.toLowerCase().includes(q);
  });

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id ?? 0 });
    setModalOpen(true);
  }

  function openEdit(item: AdminMenuRow) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      categoryId: item.categoryId,
      price: String(item.price),
      description: item.description,
      images: item.images.length > 0 ? item.images : [item.imageUrl],
      isAvailable: item.isAvailable,
      isFeatured: item.isFeatured,
    });
    setModalOpen(true);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) {
          await swalError("Gagal Unggah Foto", data.error || `Gagal mengunggah ${file.name}.`);
          return;
        }
        uploadedUrls.push(data.imageUrl);
      }

      setForm((prev) => {
        const isOnlyPlaceholder =
          prev.images.length === 1 && prev.images[0].endsWith(".svg");
        const base = isOnlyPlaceholder ? [] : prev.images;
        const merged = [...base];
        for (const u of uploadedUrls) {
          if (!merged.includes(u)) merged.push(u);
        }
        return { ...prev, images: merged };
      });
      await swalSuccess(
        "Foto Diunggah",
        uploadedUrls.length > 1
          ? `${uploadedUrls.length} foto produk berhasil ditambahkan.`
          : "Foto produk berhasil ditambahkan."
      );
    } catch {
      await swalError("Gagal Unggah Foto", "Terjadi kesalahan saat mengunggah foto.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function makePrimaryImage(idx: number) {
    setForm((prev) => {
      if (idx <= 0 || idx >= prev.images.length) return prev;
      const next = [...prev.images];
      const [chosen] = next.splice(idx, 1);
      next.unshift(chosen);
      return { ...prev, images: next };
    });
  }

  function removeFormImage(idx: number) {
    setForm((prev) => {
      const next = prev.images.filter((_, i) => i !== idx);
      return {
        ...prev,
        images: next.length > 0 ? next : ["/uploads/cappuccino.svg"],
      };
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/menus/${editingId}` : "/api/menus";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          categoryId: Number(form.categoryId),
          price: Number(form.price),
          description: form.description,
          imageUrl: form.images[0] || "/uploads/cappuccino.svg",
          images: form.images,
          isAvailable: form.isAvailable,
          isFeatured: form.isFeatured,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Gagal Menyimpan", data.error || "Gagal menyimpan menu.");
        return;
      }
      const saved: AdminMenuRow = {
        id: data.menu.id,
        categoryId: data.menu.categoryId,
        categoryName: data.menu.category.name,
        name: data.menu.name,
        price: data.menu.price,
        description: data.menu.description,
        imageUrl: data.menu.imageUrl,
        images: parseMenuImages(data.menu.imageUrl, data.menu.images),
        isAvailable: data.menu.isAvailable,
        isFeatured: data.menu.isFeatured,
      };
      setModalOpen(false);
      if (editingId) {
        setMenus((prev) => prev.map((m) => (m.id === editingId ? saved : m)));
        await swalSuccess("Menu Diperbarui", `Menu "${saved.name}" berhasil diperbarui.`);
      } else {
        setMenus((prev) => [saved, ...prev]);
        await swalSuccess("Menu Ditambahkan", `Menu "${saved.name}" berhasil ditambahkan.`);
      }
    } catch {
      await swalError("Gagal Menyimpan", "Gagal menyimpan data ke server.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleAvailable(item: AdminMenuRow) {
    const nextValue = !item.isAvailable;
    setMenus((prev) =>
      prev.map((m) => (m.id === item.id ? { ...m, isAvailable: nextValue } : m))
    );
    try {
      const res = await fetch(`/api/menus/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: nextValue }),
      });
      if (!res.ok) {
        setMenus((prev) =>
          prev.map((m) => (m.id === item.id ? { ...m, isAvailable: item.isAvailable } : m))
        );
        await swalError("Gagal Mengubah Status", "Status ketersediaan gagal diperbarui.");
      }
    } catch {
      setMenus((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, isAvailable: item.isAvailable } : m))
      );
      await swalError("Gagal Mengubah Status", "Terjadi kesalahan jaringan.");
    }
  }

  async function handleDelete(item: AdminMenuRow) {
    const confirmed = await swalConfirmDelete(
      "Hapus Menu?",
      `Menu "${item.name}" akan dihapus permanen dan tidak dapat dikembalikan.`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/menus/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        await swalError("Gagal Menghapus", "Gagal menghapus menu.");
        return;
      }
      setMenus((prev) => prev.filter((m) => m.id !== item.id));
      await swalSuccess("Menu Dihapus", `Menu "${item.name}" berhasil dihapus.`);
    } catch {
      await swalError("Gagal Menghapus", "Terjadi kesalahan jaringan.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Summary — 1st Card Olive Gradient, 3 White Accent Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
        <div className="rounded-2xl bg-gradient-to-br from-[#2C331B] to-[#454F2B] p-3 text-[#F7F3EA] shadow-md sm:p-4">
          <p className="text-[11px] font-medium text-[#D6CEBC] sm:text-xs">Total Menu</p>
          <p className="mt-0.5 font-serif text-2xl font-bold text-white sm:mt-1 sm:text-3xl">{menus.length}</p>
        </div>

        <div className="rounded-2xl border border-[#E6DFD1] border-l-4 border-l-[#3C4226] bg-white p-3 shadow-sm sm:p-4">
          <p className="text-[11px] font-medium text-[#5E6153] sm:text-xs">Tersedia</p>
          <p className="mt-0.5 font-serif text-2xl font-bold text-[#2E331D] sm:mt-1 sm:text-3xl">{availableCount}</p>
        </div>

        <div className="rounded-2xl border border-[#E6DFD1] border-l-4 border-l-[#B87D4B] bg-white p-3 shadow-sm sm:p-4">
          <p className="text-[11px] font-medium text-[#5E6153] sm:text-xs">Favorit</p>
          <p className="mt-0.5 font-serif text-2xl font-bold text-[#2E331D] sm:mt-1 sm:text-3xl">{featuredCount}</p>
        </div>

        <div className="rounded-2xl border border-[#E6DFD1] border-l-4 border-l-[#2E331D] bg-white p-3 shadow-sm sm:p-4">
          <p className="text-[11px] font-medium text-[#5E6153] sm:text-xs">Kategori</p>
          <p className="mt-0.5 font-serif text-2xl font-bold text-[#2E331D] sm:mt-1 sm:text-3xl">{categories.length}</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E6153]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari menu..."
              className="w-full rounded-xl border border-[#E6DFD1] bg-white py-2.5 pl-10 pr-4 text-sm text-[#2E331D] placeholder:text-[#5E6153]/70 shadow-sm outline-none focus:border-[#B87D4B]"
            />
          </div>
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="rounded-xl border border-[#E6DFD1] bg-white px-3.5 py-2.5 text-sm text-[#2E331D] shadow-sm outline-none focus:border-[#B87D4B]"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          disabled={categories.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2E331D] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] shadow-sm transition hover:bg-[#3C4226] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Tambah Menu
        </button>
      </div>

      {/* Menu Grid — 2 Columns on Mobile, 3 on Tablet, 4 on Desktop */}
      {visibleMenus.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E6DFD1] bg-white p-10 text-center text-sm text-[#5E6153]">
          Belum ada menu yang cocok.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {visibleMenus.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E6DFD1] bg-white shadow-sm transition hover:border-[#B87D4B]/70 hover:shadow-md"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7F3EA]">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  loading="lazy"
                  className={`h-full w-full object-cover ${!item.isAvailable ? "grayscale opacity-75" : ""}`}
                />
                <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold shadow-sm ${
                      item.isAvailable
                        ? "bg-emerald-600/90 text-white"
                        : "bg-red-600/90 text-white"
                    }`}
                  >
                    {item.isAvailable ? "Tersedia" : "Habis"}
                  </span>
                  {item.isFeatured && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#B87D4B] px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
                      <Sparkles className="h-2.5 w-2.5" /> Favorit
                    </span>
                  )}
                </div>
                {item.images.length > 1 && (
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-[#1E2312]/80 px-2 py-0.5 text-[10px] font-semibold text-[#F5EFE4] backdrop-blur-sm">
                    <Images className="h-3 w-3" /> {item.images.length} foto
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-3">
                <span className="text-[10px] font-medium uppercase tracking-wide text-[#5E6153]">
                  {item.categoryName}
                </span>
                <h3 className="mt-0.5 line-clamp-2 font-serif text-sm font-bold leading-snug text-[#2E331D] sm:text-base">
                  {item.name}
                </h3>
                <p className="mt-1 text-sm font-bold text-[#A66D3B]">
                  {formatRupiah(item.price)}
                </p>

                {/* Quick ON / OFF Availability Switch */}
                <div className="mt-auto pt-2.5">
                  <div className="flex items-center justify-between rounded-xl border border-[#E6DFD1]/80 bg-[#FBF9F4] px-2.5 py-1.5">
                    <span
                      className={`text-[11px] font-semibold ${
                        item.isAvailable ? "text-emerald-700" : "text-red-700"
                      }`}
                    >
                      {item.isAvailable ? "Tersedia" : "Habis"}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.isAvailable}
                      aria-label={`Ubah status ketersediaan ${item.name}`}
                      onClick={() => handleToggleAvailable(item)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none ${
                        item.isAvailable ? "bg-emerald-600" : "bg-[#C8BEA8]"
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                          item.isAvailable ? "translate-x-[18px]" : "translate-x-[3px]"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-[#E6DFD1] pt-2.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#2E331D]/40 bg-white py-1.5 text-[11px] font-semibold text-[#2E331D] transition hover:bg-[#2E331D] hover:text-[#F7F3EA] sm:text-xs"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#FEE2E2] py-1.5 text-[11px] font-semibold text-[#991B1B] transition hover:bg-red-200 sm:text-xs"
                  >
                    <Trash2 className="h-3 w-3" /> Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal — Crisp White */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E2312]/65 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#E6DFD1] bg-white p-6 text-[#2E331D] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E6DFD1] pb-4">
              <h2 className="font-serif text-2xl font-bold text-[#2E331D]">
                {editingId ? "Edit Menu" : "Tambah Menu Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1.5 text-[#5E6153] hover:bg-[#F7F3EA] hover:text-[#2E331D]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#2E331D]">Nama Menu *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Contoh: Es Kopi Susu Heaven"
                  className="mt-1 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#2E331D]">Kategori *</label>
                  <select
                    required
                    value={form.categoryId}
                    onChange={(e) => setForm((p) => ({ ...p, categoryId: Number(e.target.value) }))}
                    className="mt-1 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2E331D]">Harga (Rp) *</label>
                  <input
                    type="number"
                    required
                    min={500}
                    step={500}
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    placeholder="28000"
                    className="mt-1 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2E331D]">Deskripsi</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Jelaskan rasa, bahan, atau keterangan varian Hot/Ice..."
                  className="mt-1 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[#2E331D]">
                    Foto Produk ({form.images.length} foto)
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E6DFD1] bg-[#F7F3EA] px-3.5 py-1.5 text-xs font-semibold text-[#2E331D] transition hover:border-[#B87D4B]">
                    <Upload className="h-3.5 w-3.5 text-[#B87D4B]" />
                    {uploading ? "Mengunggah..." : "Tambah Foto"}
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                </div>
                <p className="mt-1 text-[11px] text-[#5E6153]">
                  Bisa pilih lebih dari 1 foto sekaligus (JPG/PNG/WebP · Maks 5 MB). Foto pertama jadi sampul utama.
                </p>

                <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {form.images.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className={`group relative aspect-[4/3] overflow-hidden rounded-xl border-2 bg-[#F7F3EA] ${
                        idx === 0 ? "border-[#B87D4B]" : "border-[#E6DFD1]"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`Foto produk ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      {idx === 0 ? (
                        <span className="absolute left-1.5 top-1.5 rounded-full bg-[#B87D4B] px-2 py-0.5 text-[10px] font-bold text-white shadow">
                          Utama
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => makePrimaryImage(idx)}
                          title="Jadikan foto utama"
                          className="absolute left-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-[#1E2312]/80 px-2 py-0.5 text-[10px] font-semibold text-[#F7F3EA] backdrop-blur-sm transition hover:bg-[#B87D4B]"
                        >
                          <Star className="h-2.5 w-2.5" /> Utama
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeFormImage(idx)}
                        title="Hapus foto ini"
                        aria-label={`Hapus foto ${idx + 1}`}
                        className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600/90 text-white shadow transition hover:bg-red-700"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-[#2E331D]">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))}
                    className="h-4 w-4 rounded accent-[#2E331D]"
                  />
                  Tersedia hari ini
                </label>

                <label className="inline-flex items-center gap-2 text-sm text-[#2E331D]">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                    className="h-4 w-4 rounded accent-[#2E331D]"
                  />
                  Tandai Favorit / Unggulan
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#E6DFD1] pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#E6DFD1] px-4 py-2.5 text-sm font-semibold text-[#5E6153] hover:bg-[#F7F3EA] hover:text-[#2E331D]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="rounded-xl bg-[#2E331D] px-5 py-2.5 text-sm font-semibold text-[#F7F3EA] hover:bg-[#3C4226] disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Menu"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
