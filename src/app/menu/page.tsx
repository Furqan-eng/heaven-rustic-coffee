import { prisma } from "@/lib/prisma";
import { getCafeSetting } from "@/lib/settings";
import { parseMenuImages } from "@/lib/images";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MenuCatalogClient, { CategoryDTO, MenuDTO } from "@/components/MenuCatalogClient";

export const dynamic = "force-dynamic";

interface MenuPageProps {
  searchParams: Promise<{ kategori?: string }>;
}

export default async function MenuPage({ searchParams }: MenuPageProps) {
  const params = await searchParams;
  const [setting, categories, menus] = await Promise.all([
    getCafeSetting(),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    }),
    prisma.menu.findMany({
      include: { category: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { isFeatured: "desc" }, { id: "asc" }],
    }),
  ]);

  const catDTOs: CategoryDTO[] = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    group: c.group,
    sortOrder: c.sortOrder,
  }));

  const menuDTOs: MenuDTO[] = menus.map((m) => ({
    id: m.id,
    categoryId: m.categoryId,
    categoryName: m.category.name,
    categorySlug: m.category.slug,
    categoryGroup: m.category.group,
    name: m.name,
    price: m.price,
    description: m.description,
    imageUrl: m.imageUrl,
    images: parseMenuImages(m.imageUrl, m.images),
    isAvailable: m.isAvailable,
    isFeatured: m.isFeatured,
  }));

  const initialCategory =
    params.kategori && catDTOs.some((c) => c.slug === params.kategori)
      ? params.kategori
      : "all";

  return (
    <>
      <Navbar cafeName={setting.cafeName} logoUrl={setting.logoUrl} />

      <main className="flex-1 bg-[var(--bg-page)] text-[var(--text-main)] transition-colors duration-200">
        <section className="border-b border-[#4A5230] bg-gradient-to-r from-[#252B17] via-[#2E331D] to-[#3C4226] px-4 py-9 text-center text-[#EAE0CC] sm:px-6 sm:py-11">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4B98C]">
            {setting.cafeName}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-bold text-[#EAE0CC] sm:text-4xl">
            Katalog Menu
          </h1>
          <p className="mx-auto mt-1.5 max-w-lg text-sm text-[#C8BEA8]">
            {setting.tagline}
          </p>
        </section>

        <MenuCatalogClient
          categories={catDTOs}
          menus={menuDTOs}
          initialCategory={initialCategory}
        />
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
