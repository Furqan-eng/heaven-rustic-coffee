import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getCafeSetting } from "@/lib/settings";
import { CACHE_TAGS } from "@/lib/cache";

export async function GET() {
  const setting = await getCafeSetting();
  return NextResponse.json({ setting });
}

function safeAssetPath(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (
    !trimmed.includes("..") &&
    (trimmed.startsWith("/uploads/") ||
      trimmed.startsWith("/images/") ||
      trimmed.startsWith("https://"))
  ) {
    return trimmed;
  }
  return fallback;
}

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const cafeName = String(body.cafeName || "").trim();
    const tagline = String(body.tagline || "").trim();
    const aboutText = String(body.aboutText || "").trim();
    const address = String(body.address || "").trim();
    const openHours = String(body.openHours || "").trim();
    const whatsappNumber = String(body.whatsappNumber || "").trim();
    const logoUrl = safeAssetPath(String(body.logoUrl || ""), "");
    const faviconUrl = safeAssetPath(String(body.faviconUrl || ""), "");
    const heroImageUrl =
      safeAssetPath(String(body.heroImageUrl || ""), "/uploads/hero-cafe.webp") ||
      "/uploads/hero-cafe.webp";
    const instagramRaw = String(body.instagramHandle || "").trim();
    const instagramHandle = instagramRaw
      ? instagramRaw.startsWith("@")
        ? instagramRaw
        : `@${instagramRaw}`
      : "";
    const bankName = String(body.bankName || "").trim();
    const bankAccountNumber = String(body.bankAccountNumber || "").trim();
    const bankAccountHolder = String(body.bankAccountHolder || "").trim();
    const whatsappMessageTemplate = String(body.whatsappMessageTemplate || "").trim();

    if (cafeName.length < 2) {
      return NextResponse.json(
        { error: "Nama kafe minimal 2 karakter." },
        { status: 400 }
      );
    }

    const existing = await prisma.cafeSetting.findFirst();
    const payload = {
      cafeName,
      tagline,
      aboutText,
      address,
      openHours,
      whatsappNumber,
      logoUrl,
      faviconUrl,
      heroImageUrl,
      instagramHandle,
      bankName,
      bankAccountNumber,
      bankAccountHolder,
      whatsappMessageTemplate,
    };

    const setting = existing
      ? await prisma.cafeSetting.update({
          where: { id: existing.id },
          data: payload,
        })
      : await prisma.cafeSetting.create({ data: payload });

    revalidateTag(CACHE_TAGS.settings);
    revalidatePath("/", "layout");

    return NextResponse.json({ ok: true, setting });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan website." },
      { status: 500 }
    );
  }
}
