"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface MenuImageCarouselProps {
  images: string[];
  alt: string;
  grayscale?: boolean;
  className?: string;
  showThumbnails?: boolean;
}

export default function MenuImageCarousel({
  images,
  alt,
  grayscale = false,
  className = "aspect-[4/3]",
  showThumbnails = false,
}: MenuImageCarouselProps) {
  const safeImages = images.length > 0 ? images : ["/uploads/cappuccino.svg"];
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);

  // Reset slide to 0 whenever the image list changes (e.g. opening another menu modal)
  const keySignature = safeImages.join("|");
  useEffect(() => {
    setIndex(0);
  }, [keySignature]);

  const total = safeImages.length;
  const hasMultiple = total > 1;

  function prev(e?: React.MouseEvent) {
    e?.stopPropagation();
    setIndex((i) => (i - 1 + total) % total);
  }

  function next(e?: React.MouseEvent) {
    e?.stopPropagation();
    setIndex((i) => (i + 1) % total);
  }

  function handleTouchStart(e: React.TouchEvent) {
    if (!hasMultiple) return;
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  }

  function handleTouchEnd() {
    if (touchStartX.current === null) return;
    const dx = touchDeltaX.current;
    touchStartX.current = null;
    touchDeltaX.current = 0;
    if (Math.abs(dx) > 40) {
      if (dx < 0) next();
      else prev();
    }
  }

  return (
    <div className="flex flex-col">
      <div
        className={`relative w-full overflow-hidden bg-[#2E331D] select-none ${className}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex h-full w-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {safeImages.map((src, idx) => (
            <img
              key={`${src}-${idx}`}
              src={src}
              alt={`${alt}${hasMultiple ? ` (${idx + 1}/${total})` : ""}`}
              draggable={false}
              className={`h-full w-full shrink-0 object-cover ${grayscale ? "grayscale" : ""}`}
            />
          ))}
        </div>

        {hasMultiple && (
          <>
            {/* Left / Right Arrows */}
            <button
              type="button"
              onClick={prev}
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#1E2312]/70 text-[#F7F3EA] backdrop-blur-sm transition hover:bg-[#1E2312]/95"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#1E2312]/70 text-[#F7F3EA] backdrop-blur-sm transition hover:bg-[#1E2312]/95"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Counter Pill */}
            <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#1E2312]/75 px-2.5 py-1 text-[11px] font-semibold text-[#F7F3EA] backdrop-blur-sm">
              {index + 1} / {total}
            </div>

            {/* Bottom Dots */}
            <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-1.5">
              {safeImages.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex(idx);
                  }}
                  aria-label={`Lihat foto ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === index
                      ? "w-5 bg-[#D4B98C] shadow-sm"
                      : "w-2 bg-white/60 hover:bg-white/90"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {showThumbnails && hasMultiple && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto bg-[var(--bg-subtle)] p-2.5 border-t border-[var(--border-card)]">
          {safeImages.map((src, idx) => (
            <button
              key={`${src}-thumb-${idx}`}
              type="button"
              onClick={() => setIndex(idx)}
              aria-label={`Pilih foto ${idx + 1}`}
              className={`relative h-14 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                idx === index
                  ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/30"
                  : "border-transparent opacity-65 hover:opacity-100"
              }`}
            >
              <img src={src} alt={`${alt} ${idx + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
