import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getCafeSetting } from "@/lib/settings";
import AdminShell from "@/components/AdminShell";
import AdminCategoriesClient from "@/components/AdminCategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [categories, setting] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: { _count: { select: { menus: true } } },
    }),
    getCafeSetting(),
  ]);

  return (
    <AdminShell
      userName={session.name}
      logoUrl={setting.logoUrl}
      title="Kelola Kategori"
      subtitle="Atur kategori menu dan urutan tampil pada halaman katalog."
    >
      <AdminCategoriesClient
        initialCategories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          group: c.group,
          sortOrder: c.sortOrder,
          menuCount: c._count.menus,
        }))}
      />
    </AdminShell>
  );
}
