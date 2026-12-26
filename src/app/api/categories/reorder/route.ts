import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { CACHE_TAGS } from "@/lib/cache";

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const orderedIds = Array.isArray(body.orderedIds)
      ? body.orderedIds.map((id: unknown) => Number(id)).filter((id: number) => Number.isInteger(id) && id > 0)
      : [];

    if (orderedIds.length === 0) {
      return NextResponse.json({ error: "Daftar urutan kategori tidak valid." }, { status: 400 });
    }

    await prisma.$transaction(
      orderedIds.map((id: number, idx: number) =>
        prisma.category.update({
          where: { id },
          data: { sortOrder: idx + 1 },
        })
      )
    );

    revalidateTag(CACHE_TAGS.categories);
    revalidateTag(CACHE_TAGS.menus);
    revalidatePath("/");
    revalidatePath("/menu");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan urutan kategori." }, { status: 500 });
  }
}
