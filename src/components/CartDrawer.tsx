"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  X,
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  AlertCircle,
  Landmark,
  Copy,
  Check,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import {
  formatRupiah,
  normalizeWhatsappNumber,
  buildWhatsAppOrderMessage,
} from "@/lib/format";
import { swalConfirmDelete, swalSuccess } from "@/lib/swal";

interface CartDrawerProps {
  cafeName: string;
  whatsappNumber: string;
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountHolder?: string;
  whatsappMessageTemplate?: string;
}

export default function CartDrawer({
  cafeName,
  whatsappNumber,
  bankName = "",
  bankAccountNumber = "",
  bankAccountHolder = "",
  whatsappMessageTemplate = "",
}: CartDrawerProps) {
  const pathname = usePathname();
  const {
    items,
    totalItems,
    totalPrice,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [tableNumber, setTableNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");
  const [copiedRek, setCopiedRek] = useState(false);

  async function handleCopyRek() {
    if (!bankAccountNumber.trim()) return;
    try {
      await navigator.clipboard.writeText(bankAccountNumber.trim());
      setCopiedRek(true);
      setTimeout(() => setCopiedRek(false), 2000);
    } catch {
      /* ignore */
    }
  }

  if (pathname.startsWith("/admin")) {
    return null;
  }

  function handleSendWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");

    if (items.length === 0) {
      setFormError("Keranjang masih kosong.");
      return;
    }

    if (!customerName.trim()) {
      setFormError("Mohon isi Nama Pemesan terlebih dahulu.");
      return;
    }

    const cleanWa = normalizeWhatsappNumber(whatsappNumber);
    if (!cleanWa) {
      setFormError("Nomor WhatsApp kafe belum diatur.");
      return;
    }

    const message = buildWhatsAppOrderMessage({
      cafeName,
      items: items.map((i) => ({
        name: i.name,
        price: i.price,
        quantity: i.quantity,
      })),
      totalPrice,
      customerName,
      tableNumber,
      notes,
      template: whatsappMessageTemplate,
    });

    const url = `https://wa.me/${cleanWa}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      {/* Floating Cart Bar */}
      {totalItems > 0 && !isDrawerOpen && (
        <div className="fixed inset-x-0 bottom-4 z-40 mx-auto max-w-xl px-4">
          <button
            type="button"
            onClick={openDrawer}
            className="flex w-full items-center justify-between rounded-2xl border border-[#D4B98C]/50 bg-[#2E331D] px-5 py-3.5 text-[#EAE0CC] shadow-2xl transition hover:brightness-110 active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4B98C] text-[#232815]">
                <ShoppingBag className="h-5 w-5" />
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#EAE0CC] px-1 text-[11px] font-bold text-[#232815]">
                  {totalItems}
                </span>
              </span>
              <div className="text-left">
                <p className="text-xs font-medium text-[#C8BEA8]">
                  Keranjang Pesanan · {totalItems} item
                </p>
                <p className="text-base font-bold text-[#D4B98C]">
                  {formatRupiah(totalPrice)}
                </p>
              </div>
            </div>

            <span className="rounded-full bg-[#D4B98C] px-4 py-2 text-xs font-bold text-[#232815]">
              Lihat Keranjang
            </span>
          </button>
        </div>
      )}

      {/* Cart Drawer / Modal — Dual Theme Aware */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end bg-black/70 backdrop-blur-sm sm:items-stretch"
          onClick={closeDrawer}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          <div
            className="flex max-h-[92vh] w-full flex-col rounded-t-3xl border-t border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-main)] shadow-2xl sm:max-h-screen sm:max-w-md sm:rounded-l-3xl sm:rounded-tr-none sm:border-l sm:border-t-0"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-card)] bg-[var(--bg-nav)] px-5 py-4 sm:rounded-tl-3xl">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[var(--accent)]" />
                <div>
                  <h2
                    id="cart-drawer-title"
                    className="font-serif text-xl font-bold text-[var(--text-main)]"
                  >
                    Keranjang Pesanan
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">{totalItems} item dipilih</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Tutup keranjang"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--accent)]">
                    <ShoppingBag className="h-7 w-7" />
                  </span>
                  <p className="mt-4 font-serif text-xl font-semibold text-[var(--text-main)]">
                    Keranjang masih kosong
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Pilih menu favorit Anda terlebih dahulu.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Items List */}
                  <ul className="space-y-3">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-3 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-3 shadow-sm"
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-16 w-16 shrink-0 rounded-xl bg-[var(--bg-nav)] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-serif text-base font-semibold text-[var(--text-main)]">
                            {item.name}
                          </h3>
                          <p className="text-xs text-[var(--text-muted)]">
                            {formatRupiah(item.price)} / porsi
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-1.5 py-0.5">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                aria-label={`Kurangi ${item.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-main)] hover:bg-[var(--btn-primary-bg)] hover:text-[var(--btn-primary-ink)]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[1.2rem] text-center text-xs font-bold tabular-nums text-[var(--text-main)]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                aria-label={`Tambah ${item.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] hover:bg-[var(--btn-primary-hover)]"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-xs font-bold text-[var(--accent)]">
                              {formatRupiah(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Hapus ${item.name}`}
                          className="self-start rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-red-500/15 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>

                  {/* Order Form */}
                  <form
                    id="wa-order-form"
                    onSubmit={handleSendWhatsApp}
                    className="space-y-3 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-subtle)] p-4 shadow-sm"
                  >
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                      Data Pemesan
                    </h3>

                    <div>
                      <label
                        htmlFor="cart-customer-name"
                        className="block text-xs font-semibold text-[var(--text-main)]"
                      >
                        Nama Pemesan <span className="text-[var(--accent)]">*</span>
                      </label>
                      <input
                        id="cart-customer-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value);
                          if (formError) setFormError("");
                        }}
                        placeholder="Masukkan nama Anda"
                        className="mt-1 w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 outline-none focus:border-[var(--accent)]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cart-table-number"
                        className="block text-xs font-semibold text-[var(--text-main)]"
                      >
                        Nomor Meja{" "}
                        <span className="font-normal text-[var(--text-muted)]">(Opsional)</span>
                      </label>
                      <input
                        id="cart-table-number"
                        type="text"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        placeholder="Contoh: Meja 04"
                        className="mt-1 w-full rounded-xl border border-[var(--border-card)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 outline-none focus:border-[var(--accent)]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cart-notes"
                        className="block text-xs font-semibold text-[var(--text-main)]"
                      >
                        Catatan Tambahan{" "}
                        <span className="font-normal text-[var(--text-muted)]">(Opsional)</span>
                      </label>
                      <textarea
                        id="cart-notes"
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Contoh: Less sugar, es sedikit"
                        className="mt-1 w-full resize-none rounded-xl border border-[var(--border-card)] bg-[var(--bg-input)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]/60 outline-none focus:border-[var(--accent)]"
                      />
                    </div>

                    {bankAccountNumber.trim() && (
                      <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--bg-card)] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                            <Landmark className="h-3.5 w-3.5" />
                            <span>
                              Rekening Pembayaran{bankName.trim() ? ` · ${bankName.trim()}` : ""}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleCopyRek}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-card)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-main)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            {copiedRek ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-500" />
                                Tersalin
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3 text-[var(--accent)]" />
                                Salin
                              </>
                            )}
                          </button>
                        </div>
                        <p className="mt-1.5 font-mono text-base font-bold tracking-wider text-[var(--text-main)]">
                          {bankAccountNumber.trim()}
                        </p>
                        {bankAccountHolder.trim() && (
                          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                            a.n. {bankAccountHolder.trim()}
                          </p>
                        )}
                      </div>
                    )}

                    {formError && (
                      <p className="flex items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2 text-xs font-medium text-red-400">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        {formError}
                      </p>
                    )}
                  </form>
                </div>
              )}
            </div>

            {/* Footer Summary & Actions */}
            {items.length > 0 && (
              <div className="border-t border-[var(--border-card)] bg-[var(--bg-nav)] px-5 py-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-[var(--text-muted)]">
                    Total Estimasi
                  </span>
                  <span className="text-xl font-bold text-[var(--accent)]">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>

                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={async () => {
                      const confirmed = await swalConfirmDelete(
                        "Kosongkan Keranjang?",
                        "Semua menu yang sudah dipilih di keranjang akan dihapus."
                      );
                      if (confirmed) {
                        clearCart();
                        await swalSuccess("Keranjang Dikosongkan", "Semua item telah dihapus.");
                      }
                    }}
                    className="rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] px-4 py-3 text-xs font-semibold text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--text-main)]"
                  >
                    Kosongkan
                  </button>

                  <button
                    type="submit"
                    form="wa-order-form"
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--btn-primary-bg)] px-4 py-3 text-sm font-bold text-[var(--btn-primary-ink)] shadow-sm transition hover:bg-[var(--btn-primary-hover)]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Pesan via WhatsApp
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
