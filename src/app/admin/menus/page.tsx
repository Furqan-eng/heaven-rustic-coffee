import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getCafeSetting } from "@/lib/settings";
import { parseMenuImages } from "@/lib/images";
import AdminShell from "@/components/AdminShell";
import AdminMenusClient from "@/components/AdminMenusClient";

export const dynamic = "force-dynamic";

export default async function AdminMenusPage() {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [categories, menus, setting] = await Promise.all([
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    prisma.menu.findMany({
      include: { category: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { createdAt: "desc" }],
    }),
    getCafeSetting(),
  ]);

  return (
    <AdminShell
      userName={session.name}
      logoUrl={setting.logoUrl}
      title="Kelola Menu"
      subtitle="Tambah, edit, hapus menu, dan unggah foto produk Heaven Rustic Coffee."
    >
      <AdminMenusClient
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        initialMenus={menus.map((m) => ({
          id: m.id,
          categoryId: m.categoryId,
          categoryName: m.category.name,
          name: m.name,
          price: m.price,
          description: m.description,
          imageUrl: m.imageUrl,
          images: parseMenuImages(m.imageUrl, m.images),
          isAvailable: m.isAvailable,
          isFeatured: m.isFeatured,
        }))}
      />
    </AdminShell>
  );
}
