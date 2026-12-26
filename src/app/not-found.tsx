import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-page)] px-4 text-center text-[var(--text-main)]">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
        404
      </p>
      <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
        Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">
        Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center rounded-full bg-[var(--btn-primary-bg)] px-6 py-2.5 text-sm font-bold text-[var(--btn-primary-ink)] transition hover:bg-[var(--btn-primary-hover)]"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
