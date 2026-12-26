"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Download, Copy, Check, ExternalLink, Moon, Sun } from "lucide-react";

type QrCardTheme = "olive" | "cream";

interface AdminQrClientProps {
  cafeName: string;
  logoUrl?: string;
  instagramHandle?: string;
}

export default function AdminQrClient({
  cafeName,
  logoUrl,
  instagramHandle = "@heavenrusticcoffee",
}: AdminQrClientProps) {
  const [menuUrl, setMenuUrl] = useState("http://localhost:3005/menu");
  const [cardTheme, setCardTheme] = useState<QrCardTheme>("olive");
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const cardCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setMenuUrl(`${window.location.origin}/menu`);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function generate() {
      if (!menuUrl.trim()) return;
      try {
        const plainUrl = await QRCode.toDataURL(menuUrl.trim(), {
          width: 720,
          margin: 2,
          color: { dark: "#2E331D", light: "#FFFFFF" },
        });
        if (!active) return;
        setQrDataUrl(plainUrl);

        const canvas = cardCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const W = 900;
        const H = 1260;
        canvas.width = W;
        canvas.height = H;

        const isCream = cardTheme === "cream";

        // Background Gradient
        const grad = ctx.createLinearGradient(0, 0, W, H);
        if (isCream) {
          grad.addColorStop(0, "#FCF9F2");
          grad.addColorStop(0.55, "#F6EFE1");
          grad.addColorStop(1, "#ECE2CE");
        } else {
          grad.addColorStop(0, "#232915");
          grad.addColorStop(0.5, "#343C20");
          grad.addColorStop(1, "#46502C");
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Outer & Inner Borders
        ctx.strokeStyle = isCream ? "#2E331D" : "#B87D4B";
        ctx.lineWidth = 6;
        ctx.strokeRect(28, 28, W - 56, H - 56);

        ctx.strokeStyle = isCream ? "#B87D4B" : "#EAE0CC";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(46, 46, W - 92, H - 92);

        const drawRest = (logoImg: HTMLImageElement | null) => {
          if (!active) return;
          let titleY = 175;
          if (logoImg) {
            if (isCream) {
              // Perfect circular olive badge so cream logo stays crisp on light card
              const cx = W / 2;
              const cy = 142;
              const r = 74;
              ctx.save();
              ctx.beginPath();
              ctx.arc(cx, cy, r, 0, Math.PI * 2);
              ctx.fillStyle = "#3C4226";
              ctx.fill();
              ctx.lineWidth = 3;
              ctx.strokeStyle = "#B87D4B";
              ctx.stroke();
              ctx.clip();

              const maxDim = r * 1.48;
              const scale = Math.min(
                maxDim / Math.max(1, logoImg.width),
                maxDim / Math.max(1, logoImg.height)
              );
              const lw = logoImg.width * scale;
              const lh = logoImg.height * scale;
              ctx.drawImage(logoImg, cx - lw / 2, cy - lh / 2, lw, lh);
              ctx.restore();
              titleY = 278;
            } else {
              const lh = 128;
              const lw = (logoImg.width / Math.max(1, logoImg.height)) * lh;
              ctx.drawImage(logoImg, (W - lw) / 2, 74, lw, lh);
              titleY = 264;
            }
          }

          ctx.textAlign = "center";
          ctx.fillStyle = isCream ? "#2E331D" : "#F7F3EA";
          ctx.font = "700 54px Georgia, serif";
          ctx.fillText(cafeName, W / 2, titleY, 760);

          ctx.fillStyle = isCream ? "#A66D3B" : "#D4B98C";
          ctx.font = "600 22px system-ui, sans-serif";
          ctx.fillText("PINDAI UNTUK MELIHAT MENU DIGITAL", W / 2, titleY + 46);

          const qrImg = new Image();
          qrImg.onload = () => {
            if (!active) return;
            const box = 590;
            const bx = (W - box) / 2;
            const by = titleY + 86;
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(bx - 16, by - 16, box + 32, box + 32);
            ctx.strokeStyle = isCream ? "#2E331D" : "#B87D4B";
            ctx.lineWidth = 3;
            ctx.strokeRect(bx - 16, by - 16, box + 32, box + 32);
            ctx.drawImage(qrImg, bx, by, box, box);

            ctx.fillStyle = isCream ? "#5E6153" : "#D6CEBC";
            ctx.font = "500 21px system-ui, sans-serif";
            ctx.fillText(menuUrl.trim(), W / 2, by + box + 68, 760);

            ctx.fillStyle = isCream ? "#2E331D" : "#EAE0CC";
            ctx.font = "italic 23px Georgia, serif";
            ctx.fillText(
              `Eat & Drink Well${instagramHandle ? " · " + instagramHandle : ""}`,
              W / 2,
              by + box + 116
            );
          };
          qrImg.src = plainUrl;
        };

        const logo = new Image();
        logo.crossOrigin = "anonymous";
        logo.onload = () => drawRest(logo);
        logo.onerror = () => drawRest(null);
        logo.src = logoUrl || "/images/logo-cream.png";
      } catch (err) {
        console.error("QR generation failed:", err);
      }
    }
    generate();
    return () => {
      active = false;
    };
  }, [menuUrl, cafeName, logoUrl, instagramHandle, cardTheme]);

  function downloadPlainPng() {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = "heaven-rustic-menu-qr.png";
    a.click();
  }

  function downloadCardPng() {
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `heaven-rustic-kartu-meja-qr-${cardTheme}.png`;
    a.click();
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <div className="rounded-3xl border border-[#E6DFD1] bg-white p-4 shadow-sm">
        <canvas
          ref={cardCanvasRef}
          className={`w-full rounded-2xl border border-[#E6DFD1] ${
            cardTheme === "cream" ? "bg-[#FBF9F4]" : "bg-[#2E331D]"
          }`}
          aria-label="Pratinjau kartu meja QR Code"
        />
      </div>

      <div className="rounded-3xl border border-[#E6DFD1] bg-white p-6 text-[#2E331D] shadow-sm">
        <h2 className="font-serif text-2xl font-bold text-[#2E331D]">
          QR Code Meja Kafe
        </h2>
        <p className="mt-2 text-sm text-[#5E6153]">
          QR Code ini mengarah langsung ke halaman katalog{" "}
          <code className="rounded bg-[#F7F3EA] px-1.5 py-0.5 text-[#2E331D]">/menu</code>.
          Setiap pembaruan harga atau menu tidak memerlukan pencetakan ulang QR Code.
        </p>

        {/* Card Theme Selector */}
        <div className="mt-5">
          <span className="block text-xs font-semibold text-[#2E331D]">
            Tema Kartu Meja QR
          </span>
          <div className="mt-2 inline-grid grid-cols-2 gap-2 rounded-2xl border border-[#E6DFD1] bg-[#FBF9F4] p-1.5">
            <button
              type="button"
              onClick={() => setCardTheme("olive")}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                cardTheme === "olive"
                  ? "bg-[#2E331D] text-[#F7F3EA] shadow-sm"
                  : "text-[#5E6153] hover:text-[#2E331D]"
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              Tema Olive (Gelap)
            </button>
            <button
              type="button"
              onClick={() => setCardTheme("cream")}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                cardTheme === "cream"
                  ? "bg-[#B87D4B] text-white shadow-sm"
                  : "text-[#5E6153] hover:text-[#2E331D]"
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              Tema Cream (Terang)
            </button>
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="qr-url" className="block text-xs font-semibold text-[#2E331D]">
            URL Tujuan QR Code
          </label>
          <div className="mt-1.5 flex gap-2">
            <input
              id="qr-url"
              type="url"
              value={menuUrl}
              onChange={(e) => setMenuUrl(e.target.value)}
              className="flex-1 rounded-xl border border-[#E6DFD1] bg-[#FBF9F4] px-3.5 py-2.5 text-sm text-[#2E331D] outline-none focus:border-[#B87D4B] focus:bg-white"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD1] bg-[#F7F3EA] px-4 py-2 text-xs font-semibold text-[#2E331D] hover:border-[#2E331D]"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600" />
              ) : (
                <Copy className="h-4 w-4 text-[#B87D4B]" />
              )}
              {copied ? "Tersalin" : "Salin"}
            </button>
          </div>
          {menuUrl.includes("localhost") && (
            <p className="mt-2 text-xs text-[#A66D3B]">
              Catatan: Saat deploy ke domain publik, ubah URL di atas ke domain asli sebelum mencetak
              kartu meja.
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={downloadCardPng}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2E331D] px-5 py-3 text-sm font-semibold text-[#F7F3EA] shadow-sm hover:bg-[#3C4226]"
          >
            <Download className="h-4 w-4" />
            Unduh Kartu Meja (PNG)
          </button>

          <button
            type="button"
            onClick={downloadPlainPng}
            className="inline-flex items-center gap-2 rounded-xl border border-[#B87D4B] bg-caramel-soft px-5 py-3 text-sm font-semibold text-[#9E6637] transition hover:bg-[#B87D4B] hover:text-white"
          >
            <Download className="h-4 w-4" />
            Unduh QR Polos (PNG)
          </button>

          <a
            href="/menu"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E6DFD1] px-4 py-3 text-sm font-semibold text-[#2E331D] hover:bg-[#F7F3EA]"
          >
            Buka /menu <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
}
