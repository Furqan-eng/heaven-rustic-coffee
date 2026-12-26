"use client";

import { Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface AddToCartButtonProps {
  id: number;
  name: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
  size?: "sm" | "md";
  variant?: "default" | "card";
}

export default function AddToCartButton({
  id,
  name,
  price,
  imageUrl,
  isAvailable,
  size = "sm",
  variant = "default",
}: AddToCartButtonProps) {
  const { addItem, updateQuantity, getItemQuantity } = useCart();
  const qty = getItemQuantity(id);

  const isCard = variant === "card";

  if (!isAvailable) {
    return (
      <button
        type="button"
        disabled
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        className={`cursor-not-allowed rounded-full border border-red-400/40 bg-red-500/15 font-semibold text-red-400 opacity-85 ${
          size === "md" ? "px-5 py-2.5 text-sm" : "px-3.5 py-1.5 text-xs"
        }`}
      >
        Habis
      </button>
    );
  }

  if (qty > 0) {
    return (
      <div
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        className={`inline-flex items-center rounded-full border shadow-sm transition-colors duration-200 ${
          isCard
            ? "border-[var(--menu-card-divider)] bg-[var(--menu-card-stepper-bg)] text-[var(--menu-card-title)]"
            : "border-[var(--accent)] bg-[var(--bg-subtle)] text-[var(--text-main)]"
        } ${size === "md" ? "gap-3 px-2 py-1.5" : "gap-2 px-1.5 py-1"}`}
      >
        <button
          type="button"
          onClick={() => updateQuantity(id, qty - 1)}
          aria-label={`Kurangi jumlah ${name}`}
          className={`flex items-center justify-center rounded-full shadow-sm transition-colors ${
            isCard
              ? "bg-[var(--menu-card-stepper-minus-bg)] text-[var(--menu-card-stepper-minus-ink)] hover:bg-[var(--menu-card-btn-bg)] hover:text-[var(--menu-card-btn-ink)]"
              : "bg-[var(--bg-card)] text-[var(--text-main)] hover:bg-[var(--btn-primary-bg)] hover:text-[var(--btn-primary-ink)]"
          } ${size === "md" ? "h-8 w-8" : "h-6 w-6"}`}
        >
          <Minus className={size === "md" ? "h-4 w-4" : "h-3.5 w-3.5"} />
        </button>

        <span
          className={`min-w-[1.25rem] text-center font-bold tabular-nums ${
            isCard ? "text-[var(--menu-card-title)]" : "text-[var(--text-main)]"
          } ${size === "md" ? "text-sm" : "text-xs"}`}
        >
          {qty}
        </span>

        <button
          type="button"
          onClick={() => updateQuantity(id, qty + 1)}
          aria-label={`Tambah jumlah ${name}`}
          className={`flex items-center justify-center rounded-full transition-colors ${
            isCard
              ? "bg-[var(--menu-card-btn-bg)] text-[var(--menu-card-btn-ink)] hover:bg-[var(--menu-card-btn-hover)]"
              : "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] hover:bg-[var(--btn-primary-hover)]"
          } ${size === "md" ? "h-8 w-8" : "h-6 w-6"}`}
        >
          <Plus className={size === "md" ? "h-4 w-4" : "h-3.5 w-3.5"} />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        addItem({ id, name, price, imageUrl });
      }}
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold shadow-sm transition-colors ${
        isCard
          ? "bg-[var(--menu-card-btn-bg)] text-[var(--menu-card-btn-ink)] hover:bg-[var(--menu-card-btn-hover)]"
          : "bg-[var(--btn-primary-bg)] text-[var(--btn-primary-ink)] hover:bg-[var(--btn-primary-hover)]"
      } ${size === "md" ? "px-5 py-2.5 text-sm" : "px-3.5 py-1.5 text-xs"}`}
    >
      <Plus className={size === "md" ? "h-4 w-4" : "h-3.5 w-3.5"} />
      Tambah
    </button>
  );
}
