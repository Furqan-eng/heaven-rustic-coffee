import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { CACHE_TAGS } from "@/lib/cache";

export async function GET() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: { _count: { select: { menus: true } } },
  });
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const rawGroup = String(body.group || "Makanan").trim();
    const group = ["Makanan", "Cemilan", "Minuman"].includes(rawGroup) ? rawGroup : "Makanan";

    if (name.length < 2) {
      return NextResponse.json({ error: "Nama kategori minimal 2 karakter." }, { status: 400 });
    }

    const lastCat = await prisma.category.findFirst({
      orderBy: [{ sortOrder: "desc" }, { id: "desc" }],
      select: { sortOrder: true },
    });
    const sortOrder = (lastCat?.sortOrder ?? 0) + 1;

    const baseSlug = slugify(body.slug ? String(body.slug) : name);
    let slug = baseSlug;
    let suffix = 1;
    while (await prisma.category.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix++}`;
    }

    const category = await prisma.category.create({
      data: { name, slug, group, sortOrder },
      include: { _count: { select: { menus: true } } },
    });

    revalidateTag(CACHE_TAGS.categories);
    revalidatePath("/");
    revalidatePath("/menu");

    return NextResponse.json({ ok: true, category }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal membuat kategori." }, { status: 500 });
  }
}
