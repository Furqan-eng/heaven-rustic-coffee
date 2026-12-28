"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, RotateCcw, Save, Image as ImageIcon, ShieldCheck, Eye, EyeOff, Landmark, MessageSquareText } from "lucide-react";
import { swalSuccess, swalError } from "@/lib/swal";
import { buildWhatsAppOrderMessage, DEFAULT_WHATSAPP_TEMPLATE } from "@/lib/format";

const WA_TEMPLATE_PRESETS = [
  {
    label: "Indonesia (Bawaan)",
    value: DEFAULT_WHATSAPP_TEMPLATE,
  },
  {
    label: "Santai & Ramah",
    value: [
      "Halo kak {cafeName} 👋, mau pesan dong:",
      "",
      "{items}",
      "",
      "*Total: {total}*",
      "",
      "Atas Nama: {customerName}",
      "Meja: {tableNumber}",
      "Catatan: {notes}",
      "",
      "Makasih ya kak! 🙏",
    ].join("\n"),
  },
  {
    label: "English",
    value: [
      "Hello {cafeName}, I would like to order:",
      "",
      "{items}",
      "",
      "*Estimated Total: {total}*",
      "",
      "Name: {customerName}",
      "Table No.: {tableNumber}",
      "Notes: {notes}",
      "",
      "Thank you!",
    ].join("\n"),
  },
];

export interface CafeSettingDTO {
  id: number;
  cafeName: string;
  tagline: string;
  aboutText: string;
  address: string;
  openHours: string;
  whatsappNumber: string;
  logoUrl: string;
  faviconUrl: string;
  heroImageUrl: string;
  instagramHandle: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  whatsappMessageTemplate: string;
}

interface AdminAccountDTO {
  name: string;
  username: string;
}

interface AdminSettingsClientProps {
  initialSetting: CafeSettingDTO;
  initialAccount: AdminAccountDTO;
}

export default function AdminSettingsClient({
  initialSetting,
  initialAccount,
}: AdminSettingsClientProps) {
  const router = useRouter();
  const [form, setForm] = useState<CafeSettingDTO>(initialSetting);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [saving, setSaving] = useState(false);

  const [account, setAccount] = useState({
    name: initialAccount.name,
    username: initialAccount.username,
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingAccount, setSavingAccount] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  async function handleUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "logo" | "hero" | "favicon"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (kind === "logo") setUploadingLogo(true);
    else if (kind === "favicon") setUploadingFavicon(true);
    else setUploadingHero(true);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("prefix", kind);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Gagal Unggah Gambar", data.error || "Gagal mengunggah gambar.");
        return;
      }
      if (kind === "logo") {
        setForm((prev) => ({ ...prev, logoUrl: data.imageUrl }));
        await swalSuccess(
          "Logo Diunggah",
          "Klik Simpan Pengaturan Website untuk menerapkan logo baru."
        );
      } else if (kind === "favicon") {
        setForm((prev) => ({ ...prev, faviconUrl: data.imageUrl }));
        await swalSuccess(
          "Favicon Diunggah",
          "Klik Simpan Pengaturan Website untuk menerapkan ikon tab browser baru."
        );
      } else {
        setForm((prev) => ({ ...prev, heroImageUrl: data.imageUrl }));
        await swalSuccess(
          "Foto Hero Diunggah",
          "Klik Simpan Pengaturan Website untuk menerapkan foto hero baru."
        );
      }
    } catch {
      await swalError("Gagal Unggah Gambar", "Terjadi kesalahan saat mengunggah gambar.");
    } finally {
      if (kind === "logo") setUploadingLogo(false);
      else if (kind === "favicon") setUploadingFavicon(false);
      else setUploadingHero(false);
      e.target.value = "";
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Gagal Menyimpan", data.error || "Gagal menyimpan pengaturan.");
        return;
      }
      setForm(data.setting);
      await swalSuccess(
        "Pengaturan Tersimpan!",
        "Pengaturan website berhasil disimpan dan langsung aktif di seluruh halaman."
      );
      router.refresh();
    } catch {
      await swalError("Gagal Menyimpan", "Tidak dapat terhubung ke server.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault();
    setSavingAccount(true);
    try {
      const res = await fetch("/api/auth/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(account),
      });
      const data = await res.json();
      if (!res.ok) {
        await swalError("Gagal Memperbarui Akun", data.error || "Terjadi kesalahan.");
        return;
      }
      setAccount((prev) => ({
        ...prev,
        name: data.user.name,
        username: data.user.username,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
      await swalSuccess(
        "Akun Admin Diperbarui!",
        data.passwordChanged
          ? `Username (${data.user.username}) dan password baru berhasil disimpan.`
          : `Profil & username (${data.user.username}) berhasil diperbarui.`
      );
      router.refresh();
    } catch {
      await swalError("Gagal Memperbarui Akun", "Tidak dapat terhubung ke server.");
    } finally {
      setSavingAccount(false);
    }
  }

  const previewLogo = form.logoUrl || "/images/logo-cream.png";

  return (
    <div className="space-y-6">
    <form onSubmit={handleSave} className="space-y-6">
      {/* Visual Branding: Logo & Hero Banner */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Logo Card */}
        <section className="rounded-3xl border border-[#E6DFD1] bg-white p-6 shadow-sm">
          <h2 className="font-serif text-xl font-bold text-[#2E331D]">Logo Website</h2>
          <p className="mt-1 text-xs text-[#5E6153]">
            Disarankan menggunakan PNG transparan agar menyatu rapi pada Mode Gelap dan Mode Terang.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#4A5230] bg-[#2E331D] p-5">
              <img
                src={previewLogo}
                alt="Pratinjau logo mode gelap"
                className="h-16 w-auto object-contain"
              />
              <span className="mt-2.5 text-[11px] font-medium text-[#C8BEA8]">
                Mode Gelap (Olive)
              </span>
            </div>

            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#E6DFD1] bg-[#F7F3EA] p-5">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#3C4226] p-2 shadow-sm ring-1 ring-[#2E331D]/20">
                <img
                  src={previewLogo}
                  alt="Pratinjau logo mode terang"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="mt-2.5 text-[11px] font-medium text-[#5E6153]">
                Mode Terang (Badge Bulat)
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#2E331D] px-4 py-2.5 text-xs font-semibold text-[#F7F3EA] shadow-sm transition hover:bg-[#3C4226]">
              <Upload className="h-4 w-4" />
              {uploadingLogo ? "Mengunggah..." : "Unggah Logo Baru"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => handleUpload(e, "logo")}
                disabled={uploadingLogo}
                className="hidden"
              />
            </label>

            {form.logoUrl && (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, logoUrl: "" }))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD1] bg-[#F7F3EA] px-3.5 py-2.5 text-xs font-semibold text-[#5E6153] transition hover:border-[#2E331D] hover:text-[#2E331D]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Pakai Logo Bawaan
              </button>
            )}
          </div>
        </section>

        {/* Hero Banner Card */}
        <section className="rounded-3xl border border-[#E6DFD1] bg-white p-6 shadow-sm">
          <h2 className="font-serif text-xl font-bold text-[#2E331D]">Foto Banner Hero</h2>
          <p className="mt-1 text-xs text-[#5E6153]">
            Foto latar belakang utama pada bagian atas halaman Beranda (disarankan rasio lanskap 16:9).
          </p>

          <div className="relative mt-4 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#E6DFD1] bg-[#2E331D]">
            {form.heroImageUrl ? (
              <img
                src={form.heroImageUrl}
                alt="Pratinjau Hero Banner"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[#C8BEA8]">
                <ImageIcon className="h-8 w-8" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-[#1E2312]/35 via-[#2B311A]/50 to-[#2E331D]/85" />
            <div className="absolute inset-x-0 bottom-3 px-4 text-center">
              <p className="font-serif text-lg font-bold text-[#F7F3EA] drop-shadow">
                {form.cafeName || "Heaven Rustic Coffee"}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#2E331D] px-4 py-2.5 text-xs font-semibold text-[#F7F3EA] shadow-sm transition hover:bg-[#3C4226]">
              <Upload className="h-4 w-4" />
              {uploadingHero ? "Mengunggah..." : "Unggah Foto Hero"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleUpload(e, "hero")}
                disabled={uploadingHero}
                className="hidden"
              />
            </label>

            {form.heroImageUrl !== "/uploads/hero-cafe.webp" && (
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    heroImageUrl: "/uploads/hero-cafe.webp",
                  }))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD1] bg-[#F7F3EA] px-3.5 py-2.5 text-xs font-semibold text-[#5E6153] transition hover:border-[#2E331D] hover:text-[#2E331D]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Foto Hero
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Favicon Browser Card */}
      <section className="rounded-3xl border border-[#E6DFD1] bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#2E331D]">
              Favicon (Ikon Tab Browser)
            </h2>
            <p className="mt-1 text-xs text-[#5E6153]">
              Ikon kecil yang muncul di tab browser. Mendukung file <strong>.ico</strong>,{" "}
              <strong>.png</strong>, atau <strong>.webp</strong> (disarankan rasio 1:1).
            </p>
          </div>

          {/* Browser Tab Mini Preview */}
          <div className="inline-flex items-center gap-2.5 self-start rounded-xl border border-[#E6DFD1] bg-[#F4F2EC] px-3.5 py-2 shadow-inner sm:self-auto">
            <img
              src={form.faviconUrl || form.logoUrl || "/images/logo-cream.png"}
              alt="Pratinjau favicon"
              className="h-5 w-5 rounded object-contain bg-[#2E331D] p-0.5"
            />
            <span className="max-w-[160px] truncate text-xs font-medium text-[#2E331D]">
              {form.cafeName || "Heaven Rustic Coffee"}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#2E331D] px-4 py-2.5 text-xs font-semibold text-[#F7F3EA] shadow-sm transition hover:bg-[#3C4226]">
            <Upload className="h-4 w-4" />
            {uploadingFavicon ? "Mengunggah..." : "Unggah Favicon (.ico / .png)"}
            <input
              type="file"
              accept=".ico,image/x-icon,image/vnd.microsoft.icon,image/png,image/webp"
              onChange={(e) => handleUpload(e, "favicon")}
              disabled={uploadingFavicon}
              className="hidden"
            />
          </label>

          {form.faviconUrl && (
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, faviconUrl: "" }))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD1] bg-[#F7F3EA] px-3.5 py-2.5 text-xs font-semibold text-[#5E6153] transition hover:border-[#2E331D] hover:text-[#2E331D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Gunakan Logo Default
            </button>
          )}
        </div>
      </section>

      {/* Cafe Information Form */}
      <section className="rounded-3xl border border-[#E6DFD1] bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-[#2E331D]">Informasi Kafe &amp; Kontak</h2>
        <p className="mt-1 text-xs text-[#5E6153]">
          Perubahan di sini otomatis memperbarui Beranda, Footer, Tentang Kami, dan tujuan Pesan via WhatsApp.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#2E331D]">
              Nama Kafe <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={form.cafeName}
              onChange={(e) => setForm((p) => ({ ...p, cafeName: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2E331D]">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2E331D]">
              Nomor HP / WhatsApp Pemesanan
            </label>
            <input
              type="tel"
              value={form.whatsappNumber}
              onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
              placeholder="Contoh: 081234567890 atau 6281234567890"
              className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
            />
            <p className="mt-1 text-[11px] text-[#5E6153]">
              Awalan 08 akan otomatis dikonversi ke format 628 saat tombol Pesan via WhatsApp diklik.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2E331D]">
              Username Instagram
            </label>
            <input
              type="text"
              value={form.instagramHandle}
              onChange={(e) => setForm((p) => ({ ...p, instagramHandle: e.target.value }))}
              placeholder="@heavenrusticcoffee"
              className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2E331D]">Alamat Lengkap</label>
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2E331D]">Jam Operasional</label>
            <textarea
              rows={3}
              value={form.openHours}
              onChange={(e) => setForm((p) => ({ ...p, openHours: e.target.value }))}
              placeholder="Buka Setiap Hari: 07.00 - 23.00 WIB"
              className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
            />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-xs font-semibold text-[#2E331D]">
            Deskripsi Tentang Kami
          </label>
          <textarea
            rows={4}
            value={form.aboutText}
            onChange={(e) => setForm((p) => ({ ...p, aboutText: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
          />
        </div>

        {/* Rekening Pembayaran */}
        <div className="mt-6 rounded-2xl border border-[#E6DFD1] bg-[#FBF9F4] p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Landmark className="h-4 w-4 text-[#B87D4B]" />
            <h3 className="font-serif text-base font-bold text-[#2E331D]">
              Rekening Pembayaran (Opsional)
            </h3>
          </div>
          <p className="mt-1 text-xs text-[#5E6153]">
            Jika diisi, nomor rekening akan otomatis tampil di bawah kolom Catatan pada Keranjang Pesanan pelanggan lengkap dengan tombol Salin.
          </p>

          <div className="mt-4 grid gap-3.5 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#2E331D]">
                Nama Bank
              </label>
              <input
                type="text"
                value={form.bankName}
                onChange={(e) => setForm((p) => ({ ...p, bankName: e.target.value }))}
                placeholder="Contoh: BCA / BRI / BSI"
                className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-white px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2E331D]">
                Nomor Rekening
              </label>
              <input
                type="text"
                value={form.bankAccountNumber}
                onChange={(e) => setForm((p) => ({ ...p, bankAccountNumber: e.target.value }))}
                placeholder="Contoh: 1234567890"
                className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-white px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2E331D]">
                Atas Nama
              </label>
              <input
                type="text"
                value={form.bankAccountHolder}
                onChange={(e) => setForm((p) => ({ ...p, bankAccountHolder: e.target.value }))}
                placeholder="Contoh: Heaven Rustic Coffee"
                className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-white px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B]"
              />
            </div>
          </div>
        </div>

        {/* Template & Bahasa Pesan WhatsApp */}
        <div className="mt-5 rounded-2xl border border-[#E6DFD1] bg-[#FBF9F4] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-[#B87D4B]" />
              <h3 className="font-serif text-base font-bold text-[#2E331D]">
                Template &amp; Bahasa Pesan WhatsApp
              </h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {WA_TEMPLATE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setForm((p) => ({ ...p, whatsappMessageTemplate: preset.value }))
                  }
                  className="rounded-lg border border-[#E6DFD1] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2E331D] transition hover:border-[#B87D4B] hover:bg-[#F7F3EA]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-1 text-xs text-[#5E6153]">
            Ubah kalimat atau bahasa pesan otomatis yang dikirim ke WhatsApp saat pelanggan menekan <strong>Pesan via WhatsApp</strong>. Kosongkan untuk memakai bahasa Indonesia bawaan.
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {["{cafeName}", "{items}", "{total}", "{customerName}", "{tableNumber}", "{notes}"].map(
              (token) => (
                <code
                  key={token}
                  className="rounded-md border border-[#E6DFD1] bg-white px-2 py-0.5 text-[11px] font-medium text-[#A66D3B]"
                >
                  {token}
                </code>
              )
            )}
          </div>

          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#2E331D]">
                Format Pesan
              </label>
              <textarea
                rows={8}
                value={form.whatsappMessageTemplate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, whatsappMessageTemplate: e.target.value }))
                }
                placeholder={DEFAULT_WHATSAPP_TEMPLATE}
                className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-white px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#2E331D] outline-none focus:border-[#B87D4B]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2E331D]">
                Pratinjau Pesan WhatsApp
              </label>
              <pre className="mt-1.5 h-[196px] overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#E6DFD1] bg-[#E8F5E9]/60 p-3.5 font-sans text-xs leading-relaxed text-[#2E331D]">
                {buildWhatsAppOrderMessage({
                  cafeName: form.cafeName || "Heaven Rustic Coffee",
                  items: [
                    { name: "Es Kopi Susu Heaven", price: 28000, quantity: 2 },
                    { name: "Ayam Kremes", price: 33000, quantity: 1 },
                  ],
                  totalPrice: 89000,
                  customerName: "Budi",
                  tableNumber: "Meja 04",
                  notes: "Less sugar",
                  template: form.whatsappMessageTemplate,
                })}
              </pre>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-[#E6DFD1] pt-5">
          <button
            type="submit"
            disabled={saving || uploadingLogo || uploadingHero || uploadingFavicon}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#232915] via-[#2E331D] to-[#3C4226] px-6 py-3 text-sm font-semibold text-[#F7F3EA] shadow-sm transition hover:brightness-110 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? "Menyimpan..." : "Simpan Pengaturan Website"}
          </button>
        </div>
      </section>
    </form>

    {/* Admin Account & Security Form */}
    <form
      onSubmit={handleSaveAccount}
      className="rounded-3xl border border-[#E6DFD1] bg-white p-6 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-[#2E331D]">
            <ShieldCheck className="h-5 w-5 text-[#B87D4B]" />
            Keamanan &amp; Akun Admin
          </h2>
          <p className="mt-1 text-xs text-[#5E6153]">
            Ubah nama tampilan, username login, atau password admin. Password saat ini wajib diisi untuk konfirmasi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPasswords((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3 py-1.5 text-xs font-semibold text-[#5E6153] transition hover:border-[#2E331D] hover:text-[#2E331D]"
        >
          {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {showPasswords ? "Sembunyikan Sandi" : "Tampilkan Sandi"}
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-[#2E331D]">
            Nama Admin <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            required
            value={account.name}
            onChange={(e) => setAccount((p) => ({ ...p, name: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2E331D]">
            Username Login <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            required
            value={account.username}
            onChange={(e) => setAccount((p) => ({ ...p, username: e.target.value }))}
            placeholder="admin"
            className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-[#2E331D]">
            Password Saat Ini <span className="text-red-600">*</span>
          </label>
          <input
            type={showPasswords ? "text" : "password"}
            required
            value={account.currentPassword}
            onChange={(e) => setAccount((p) => ({ ...p, currentPassword: e.target.value }))}
            placeholder="Masukkan password admin saat ini"
            className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2E331D]">
            Password Baru <span className="font-normal text-[#5E6153]">(Opsional, min. 6 karakter)</span>
          </label>
          <input
            type={showPasswords ? "text" : "password"}
            value={account.newPassword}
            onChange={(e) => setAccount((p) => ({ ...p, newPassword: e.target.value }))}
            placeholder="Kosongkan jika tidak ganti password"
            className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2E331D]">
            Konfirmasi Password Baru
          </label>
          <input
            type={showPasswords ? "text" : "password"}
            value={account.confirmPassword}
            onChange={(e) => setAccount((p) => ({ ...p, confirmPassword: e.target.value }))}
            placeholder="Ulangi password baru"
            className="mt-1.5 w-full rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
          />
        </div>
      </div>

      <div className="mt-6 flex justify-end border-t border-[#E6DFD1] pt-5">
        <button
          type="submit"
          disabled={savingAccount}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2E331D] px-6 py-3 text-sm font-semibold text-[#F7F3EA] shadow-sm transition hover:bg-[#3C4226] disabled:opacity-50"
        >
          <ShieldCheck className="h-4 w-4" />
          {savingAccount ? "Menyimpan Akun..." : "Simpan Akun Admin"}
        </button>
      </div>
    </form>
    </div>
  );
}
