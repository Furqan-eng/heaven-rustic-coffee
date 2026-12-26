import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getSession } from "@/lib/auth";
import { getSupabaseAdmin, MENU_IMAGES_BUCKET } from "@/lib/supabase";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/x-icon": "ico",
  "image/vnd.microsoft.icon": "ico",
};

function matchesMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 4) return false;
  if (mime === "image/x-icon" || mime === "image/vnd.microsoft.icon") {
    return buf[0] === 0x00 && buf[1] === 0x00 && buf[2] === 0x01 && buf[3] === 0x00;
  }
  if (buf.length < 12) return false;
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "File gambar tidak ditemukan." }, { status: 400 });
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Ukuran file maksimal 5 MB." }, { status: 400 });
    }

    let mime = file.type;
    if (!mime && file.name.toLowerCase().endsWith(".ico")) {
      mime = "image/x-icon";
    }

    const ext = ALLOWED_MIME[mime];
    if (!ext) {
      return NextResponse.json(
        { error: "Format tidak didukung. Gunakan JPG, PNG, WebP, atau ICO." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!matchesMagicBytes(buffer, mime)) {
      return NextResponse.json(
        { error: "Konten file tidak sesuai dengan format gambar yang diizinkan." },
        { status: 400 }
      );
    }

    const rawPrefix = String(formData.get("prefix") || "menu").toLowerCase();
    const prefix = ["menu", "logo", "hero", "favicon"].includes(rawPrefix) ? rawPrefix : "menu";

    const filename = `${prefix}/${prefix}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const supabase = getSupabaseAdmin();

    const { error: uploadError } = await supabase.storage
      .from(MENU_IMAGES_BUCKET)
      .upload(filename, buffer, {
        contentType: mime,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `Gagal mengunggah ke Supabase Storage: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: publicData } = supabase.storage
      .from(MENU_IMAGES_BUCKET)
      .getPublicUrl(filename);

    return NextResponse.json({
      ok: true,
      imageUrl: publicData.publicUrl,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Gagal mengunggah gambar.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
