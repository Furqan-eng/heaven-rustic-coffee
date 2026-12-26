import Link from "next/link";
import { Clock, MapPin, Instagram } from "lucide-react";

interface FooterProps {
  cafeName: string;
  tagline: string;
  address: string;
  openHours: string;
  logoUrl?: string;
  instagramHandle?: string;
}

export default function Footer({
  cafeName,
  tagline,
  address,
  openHours,
  logoUrl,
  instagramHandle = "@heavenrusticcoffee",
}: FooterProps) {
  const igClean = instagramHandle.replace(/^@/, "").trim();
  return (
    <footer className="mt-auto border-t border-[#4A5230] bg-[#2E331D] pb-24 text-[#EAE0CC] sm:pb-12">
      <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <img
                src={logoUrl || "/images/logo-cream.png"}
                alt={`Logo ${cafeName}`}
                className="h-12 w-auto object-contain"
              />
              <span className="font-serif text-xl font-semibold text-[#EAE0CC]">{cafeName}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#C8BEA8]">{tagline}</p>
            {igClean && (
              <a
                href={`https://instagram.com/${igClean}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#4A5230] bg-[#3C4226]/70 px-3.5 py-1.5 text-xs font-medium text-[#EAE0CC] transition hover:border-[#D4B98C] hover:text-[#D4B98C]"
              >
                <Instagram className="h-3.5 w-3.5 text-[#D4B98C]" />
                @{igClean}
              </a>
            )}
          </div>

          <div className="space-y-3 text-sm text-[#C8BEA8]">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#D4B98C]">
              Lokasi &amp; Jam Buka
            </h3>
            <p className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4B98C]" />
              <span>{address}</span>
            </p>
            <p className="flex items-start gap-2.5 whitespace-pre-line">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D4B98C]" />
              <span>{openHours}</span>
            </p>
          </div>

          <div className="space-y-3 text-sm">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#D4B98C]">
              Navigasi
            </h3>
            <ul className="space-y-2 text-[#C8BEA8]">
              <li>
                <Link href="/" className="hover:text-[#D4B98C] transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/menu" className="hover:text-[#D4B98C] transition-colors">
                  Daftar Menu
                </Link>
              </li>
              <li>
                <Link href="/tentang" className="hover:text-[#D4B98C] transition-colors">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="text-[#C8BEA8]/65 hover:text-[#D4B98C] transition-colors">
                  Panel Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#4A5230]/70 pt-6 text-center text-xs text-[#C8BEA8]/70">
          © {new Date().getFullYear()} {cafeName}. Sistem Katalog Menu Digital Interaktif.
        </div>
      </div>
    </footer>
  );
}
