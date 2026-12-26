export function formatRupiah(amount: number): string {
  const value = Number.isFinite(amount) ? Math.round(amount) : 0;
  return "Rp " + value.toLocaleString("id-ID");
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "kategori"
  );
}

/**
 * Clean non-digit characters and normalize Indonesian 08... prefix to 628...
 */
export function normalizeWhatsappNumber(raw: string): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("08")) {
    return "62" + digits.slice(1);
  }
  if (digits.startsWith("0")) {
    return "62" + digits.slice(1);
  }
  return digits;
}

export interface WhatsAppOrderItem {
  name: string;
  price: number;
  quantity: number;
}

export function buildWhatsAppOrderMessage(params: {
  cafeName: string;
  items: WhatsAppOrderItem[];
  totalPrice: number;
  customerName: string;
  tableNumber?: string;
  notes?: string;
}): string {
  const itemLines = params.items.map(
    (item, index) =>
      `${index + 1}. ${item.name} (${item.quantity}x) - ${formatRupiah(item.price * item.quantity)}`
  );

  const tableText = params.tableNumber?.trim() ? params.tableNumber.trim() : "-";
  const notesText = params.notes?.trim() ? params.notes.trim() : "-";

  return [
    `Halo ${params.cafeName}, saya ingin memesan:`,
    "",
    ...itemLines,
    "",
    `*Total Estimasi: ${formatRupiah(params.totalPrice)}*`,
    "",
    `Nama: ${params.customerName.trim()}`,
    `No. Meja: ${tableText}`,
    `Catatan: ${notesText}`,
    "",
    "Terima kasih!",
  ].join("\n");
}
