import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { sanitizeMenuImages } from "@/lib/images";
import { CACHE_TAGS } from "@/lib/cache";

export async function GET() {
  const menus = await prisma.menu.findMany({
    include: { category: true },
    orderBy: [{ category: { sortOrder: "asc" } }, { createdAt: "desc" }],
  });
  return NextResponse.json({ menus });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const categoryId = Number(body.categoryId);
    const price = Math.round(Number(body.price));
    const description = String(body.description || "").trim();
    const { imageUrl, imagesJson } = sanitizeMenuImages(
      body.images,
      String(body.imageUrl || "/uploads/cappuccino.svg")
    );
    const isAvailable = body.isAvailable !== false;
    const isFeatured = Boolean(body.isFeatured);

    if (name.length < 2) {
      return NextResponse.json({ error: "Nama menu minimal 2 karakter." }, { status: 400 });
    }
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return NextResponse.json({ error: "Kategori wajib dipilih." }, { status: 400 });
    }
    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json({ error: "Harga harus lebih dari 0." }, { status: 400 });
    }

    const menu = await prisma.menu.create({
      data: {
        categoryId,
        name,
        price,
        description,
        imageUrl,
        images: imagesJson,
        isAvailable,
        isFeatured,
      },
      include: { category: true },
    });

    revalidateTag(CACHE_TAGS.menus);
    revalidatePath("/");
    revalidatePath("/menu");

    return NextResponse.json({ ok: true, menu }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambahkan menu." }, { status: 500 });
  }
}
