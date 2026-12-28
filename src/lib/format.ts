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

export const DEFAULT_WHATSAPP_TEMPLATE = [
  "Halo {cafeName}, saya ingin memesan:",
  "",
  "{items}",
  "",
  "*Total Estimasi: {total}*",
  "",
  "Nama: {customerName}",
  "No. Meja: {tableNumber}",
  "Catatan: {notes}",
  "",
  "Terima kasih!",
].join("\n");

export function buildWhatsAppOrderMessage(params: {
  cafeName: string;
  items: WhatsAppOrderItem[];
  totalPrice: number;
  customerName: string;
  tableNumber?: string;
  notes?: string;
  template?: string;
}): string {
  const itemLines = params.items
    .map(
      (item, index) =>
        `${index + 1}. ${item.name} (${item.quantity}x) - ${formatRupiah(item.price * item.quantity)}`
    )
    .join("\n");

  const tableText = params.tableNumber?.trim() ? params.tableNumber.trim() : "-";
  const notesText = params.notes?.trim() ? params.notes.trim() : "-";
  const templateText = params.template?.trim()
    ? params.template
    : DEFAULT_WHATSAPP_TEMPLATE;

  return templateText
    .replaceAll("{cafeName}", params.cafeName)
    .replaceAll("{items}", itemLines)
    .replaceAll("{total}", formatRupiah(params.totalPrice))
    .replaceAll("{customerName}", params.customerName.trim())
    .replaceAll("{tableNumber}", tableText)
    .replaceAll("{notes}", notesText);
}
