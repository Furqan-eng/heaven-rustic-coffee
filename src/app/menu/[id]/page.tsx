import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Sparkles, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCafeSetting } from "@/lib/settings";
import { formatRupiah } from "@/lib/format";
import { parseMenuImages } from "@/lib/images";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AddToCartButton from "@/components/AddToCartButton";
import MenuImageCarousel from "@/components/MenuImageCarousel";

export const dynamic = "force-dynamic";

interface DetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function MenuDetailPage({ params }: DetailPageProps) {
  const { id } = await params;
  const menuId = Number(id);
  if (!Number.isInteger(menuId) || menuId <= 0) {
    notFound();
  }

  const [setting, item] = await Promise.all([
    getCafeSetting(),
    prisma.menu.findUnique({
      where: { id: menuId },
      include: { category: true },
    }),
  ]);

  if (!item) {
    notFound();
  }

  const related = await prisma.menu.findMany({
    where: { categoryId: item.categoryId, id: { not: item.id } },
    take: 3,
    orderBy: { isFeatured: "desc" },
  });

  const badgeLabel = item.isFeatured
    ? item.description.includes("Rekomendasi")
      ? "Rekomendasi"
      : "Favorit"
    : null;

  const menuImages = parseMenuImages(item.imageUrl, item.images);

  return (
    <>
      <Navbar cafeName={setting.cafeName} logoUrl={setting.logoUrl} />

      <main className="flex-1 bg-[var(--bg-page)] text-[var(--text-main)] transition-colors duration-200">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] shadow-sm transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Menu
          </Link>

          <div className="mt-6 grid overflow-hidden rounded-3xl border border-[var(--border-card)] bg-[var(--bg-card)] shadow-md md:grid-cols-2">
            <div className="w-full bg-[var(--bg-subtle)]">
              <MenuImageCarousel
                images={menuImages}
                alt={item.name}
                grayscale={!item.isAvailable}
                showThumbnails
                className="aspect-[4/3] md:min-h-[380px]"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-main)]">
                    {item.category.name}
                  </span>
                  {badgeLabel && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--badge-bg)] px-3 py-1 text-xs font-bold text-[var(--badge-ink)]">
                      <Sparkles className="h-3 w-3" /> {badgeLabel}
                    </span>
                  )}
                </div>

                <h1 className="mt-4 font-serif text-3xl font-bold text-[var(--text-main)] sm:text-4xl">
                  {item.name}
                </h1>

                <p className="mt-3 text-2xl font-bold text-[var(--accent)]">
                  {formatRupiah(item.price)}
                </p>

                <div className="mt-4">
                  {item.isAvailable ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-500">
                      <CheckCircle2 className="h-4 w-4" /> Tersedia Hari Ini
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/15 px-3.5 py-1.5 text-xs font-semibold text-red-400">
                      <XCircle className="h-4 w-4" /> Sedang Habis
                    </span>
                  )}
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
                  {item.description}
                </p>
              </div>

              <div className="mt-8 border-t border-[var(--border-card)] pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <AddToCartButton
                    id={item.id}
                    name={item.name}
                    price={item.price}
                    imageUrl={item.imageUrl}
                    isAvailable={item.isAvailable}
                    size="md"
                  />
                  <span className="text-xs text-[var(--text-muted)]">
                    Tersimpan otomatis di keranjang pesanan
                  </span>
                </div>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <section className="mt-14">
              <h2 className="font-serif text-2xl font-bold text-[var(--text-main)]">
                Pilihan Lain di Kategori {item.category.name}
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
                {related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/menu/${rel.id}`}
                    className="group overflow-hidden rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] shadow-sm transition hover:-translate-y-1 hover:border-[var(--accent)]"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--bg-subtle)]">
                      <img
                        src={rel.imageUrl}
                        alt={rel.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-serif text-lg font-bold text-[var(--text-main)] group-hover:text-[var(--accent)] transition-colors">
                        {rel.name}
                      </h3>
                      <p className="mt-1 text-sm font-bold text-[var(--accent)]">
                        {formatRupiah(rel.price)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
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
