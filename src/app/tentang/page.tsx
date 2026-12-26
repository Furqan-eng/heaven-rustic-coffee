import Link from "next/link";
import { Clock, MapPin, MessageCircle, ArrowRight, Instagram } from "lucide-react";
import { getCafeSetting } from "@/lib/settings";
import { normalizeWhatsappNumber } from "@/lib/format";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function TentangPage() {
  const setting = await getCafeSetting();
  const cleanWa = normalizeWhatsappNumber(setting.whatsappNumber);
  const igClean = (setting.instagramHandle || "").replace(/^@/, "").trim();
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    setting.address
  )}`;

  return (
    <>
      <Navbar cafeName={setting.cafeName} logoUrl={setting.logoUrl} />

      <main className="flex-1 bg-[var(--bg-page)] text-[var(--text-main)] transition-colors duration-200">
        {/* Header — Frameless Transparent Cream Logo */}
        <section className="bg-gradient-to-br from-[#232915] via-[#343C20] to-[#46502C] px-4 py-14 text-center text-[#EAE0CC] sm:px-6 sm:py-20">
          <img
            src={setting.logoUrl || "/images/logo-cream.png"}
            alt={`Logo ${setting.cafeName}`}
            className="mx-auto h-28 w-auto object-contain drop-shadow-lg md:h-32"
          />
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.22em] text-[#D4B98C]">
            Tentang Kami
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#EAE0CC] sm:text-5xl">
            {setting.cafeName}
          </h1>
          <p className="mx-auto mt-3 max-w-xl font-serif text-lg italic text-[#C8BEA8]">
            {setting.tagline}
          </p>
        </section>

        {/* Story & Info — Dual Theme Aware */}
        <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid gap-8 md:grid-cols-5">
            <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-sm sm:p-8 md:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                Profil Kafe
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[var(--text-main)] sm:text-3xl">
                Eat &amp; Drink Well di Ruang Rustic
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                {setting.aboutText
                  .split(/\n+/)
                  .filter(Boolean)
                  .map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-6 py-3 text-sm font-bold text-[var(--btn-primary-ink)] transition hover:bg-[var(--btn-primary-hover)]"
                >
                  Lihat Daftar Menu <ArrowRight className="h-4 w-4" />
                </Link>
                {igClean && (
                  <a
                    href={`https://instagram.com/${igClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-subtle)] px-5 py-3 text-sm font-semibold text-[var(--text-main)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    <Instagram className="h-4 w-4 text-[var(--accent)]" />
                    @{igClean}
                  </a>
                )}
              </div>
            </div>

            <div className="space-y-4 md:col-span-2">
              <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-sm">
                <div className="flex items-center gap-2.5 text-[var(--text-main)]">
                  <Clock className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="font-serif text-xl font-bold">Jam Operasional</h3>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--text-muted)]">
                  {setting.openHours}
                </p>
              </div>

              <div className="rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] p-6 shadow-sm">
                <div className="flex items-center gap-2.5 text-[var(--text-main)]">
                  <MapPin className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="font-serif text-xl font-bold">Alamat</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                  {setting.address}
                </p>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:opacity-80"
                >
                  Buka di Google Maps →
                </a>
              </div>

              {cleanWa && (
                <div className="rounded-3xl border border-[var(--accent)]/40 bg-[var(--bg-subtle)] p-6">
                  <h3 className="font-serif text-xl font-bold text-[var(--text-main)]">
                    Kontak Informasi
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                    Hubungi kami untuk informasi lokasi, reservasi tempat duduk, atau pemesanan via
                    WhatsApp.
                  </p>
                  <a
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-5 py-2.5 text-sm font-bold text-[var(--btn-primary-ink)] transition hover:bg-[var(--btn-primary-hover)]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Hubungi melalui WhatsApp
                  </a>
                </div>
              )}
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
