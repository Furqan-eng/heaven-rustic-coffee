import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { sanitizeMenuImages } from "@/lib/images";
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
  const menuId = Number(id);
  if (!Number.isInteger(menuId) || menuId <= 0) {
    return NextResponse.json({ error: "ID menu tidak valid." }, { status: 400 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const categoryId = Number(body.categoryId);
    const price = Math.round(Number(body.price));
    const description = String(body.description || "").trim();
    const { imageUrl, imagesJson } = sanitizeMenuImages(
      body.images,
      String(body.imageUrl || "")
    );
    const isAvailable = body.isAvailable !== false;
    const isFeatured = Boolean(body.isFeatured);

    if (name.length < 2) {
      return NextResponse.json({ error: "Nama menu minimal 2 karakter." }, { status: 400 });
    }
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return NextResponse.json({ error: "Kategori tidak valid." }, { status: 400 });
    }
    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json({ error: "Harga harus lebih dari 0." }, { status: 400 });
    }

    const updated = await prisma.menu.update({
      where: { id: menuId },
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
    revalidatePath(`/menu/${menuId}`);

    return NextResponse.json({ ok: true, menu: updated });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui menu." }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const menuId = Number(id);
  if (!Number.isInteger(menuId) || menuId <= 0) {
    return NextResponse.json({ error: "ID menu tidak valid." }, { status: 400 });
  }

  try {
    const body = await req.json();
    if (typeof body.isAvailable !== "boolean") {
      return NextResponse.json({ error: "Status ketersediaan tidak valid." }, { status: 400 });
    }

    const updated = await prisma.menu.update({
      where: { id: menuId },
      data: { isAvailable: body.isAvailable },
      select: { id: true, isAvailable: true },
    });

    revalidateTag(CACHE_TAGS.menus);
    revalidatePath("/");
    revalidatePath("/menu");

    return NextResponse.json({ ok: true, menu: updated });
  } catch {
    return NextResponse.json({ error: "Gagal mengubah status menu." }, { status: 500 });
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
  const menuId = Number(id);
  if (!Number.isInteger(menuId) || menuId <= 0) {
    return NextResponse.json({ error: "ID menu tidak valid." }, { status: 400 });
  }

  try {
    await prisma.menu.delete({ where: { id: menuId } });
    revalidateTag(CACHE_TAGS.menus);
    revalidatePath("/");
    revalidatePath("/menu");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menghapus menu." }, { status: 500 });
  }
}
