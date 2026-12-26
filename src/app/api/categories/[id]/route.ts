import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { CACHE_TAGS } from "@/lib/cache";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const catId = Number(id);
  if (!Number.isInteger(catId) || catId <= 0) {
    return NextResponse.json({ error: "ID kategori tidak valid." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const rawGroup = String(body.group || "").trim();
    const group = ["Makanan", "Cemilan", "Minuman"].includes(rawGroup) ? rawGroup : undefined;

    if (name.length < 2) {
      return NextResponse.json({ error: "Nama kategori minimal 2 karakter." }, { status: 400 });
    }

    const slug = slugify(body.slug ? String(body.slug) : name);
    const conflict = await prisma.category.findFirst({
      where: { slug, id: { not: catId } },
    });
    const finalSlug = conflict ? `${slug}-${catId}` : slug;

    const category = await prisma.category.update({
      where: { id: catId },
      data: { name, slug: finalSlug, ...(group ? { group } : {}) },
      include: { _count: { select: { menus: true } } },
    });

    revalidateTag(CACHE_TAGS.categories);
    revalidateTag(CACHE_TAGS.menus);
    revalidatePath("/");
    revalidatePath("/menu");

    return NextResponse.json({ ok: true, category });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui kategori." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const catId = Number(id);
  if (!Number.isInteger(catId) || catId <= 0) {
    return NextResponse.json({ error: "ID kategori tidak valid." }, { status: 400 });
  }

  try {
    await prisma.category.delete({ where: { id: catId } });

    const remaining = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: { id: true },
    });
    if (remaining.length > 0) {
      await prisma.$transaction(
        remaining.map((c, idx) =>
          prisma.category.update({
            where: { id: c.id },
            data: { sortOrder: idx + 1 },
          })
        )
      );
    }

    revalidateTag(CACHE_TAGS.categories);
    revalidateTag(CACHE_TAGS.menus);
    revalidatePath("/");
    revalidatePath("/menu");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus kategori." }, { status: 500 });
  }
}
