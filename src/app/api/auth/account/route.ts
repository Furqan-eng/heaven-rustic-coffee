import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession, setSessionCookie } from "@/lib/auth";

export async function PUT(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const username = String(body.username || "").trim();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    const confirmPassword = String(body.confirmPassword || "");

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Nama admin minimal 2 karakter." },
        { status: 400 }
      );
    }

    if (username.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(username)) {
      return NextResponse.json(
        {
          error:
            "Username minimal 3 karakter dan hanya boleh huruf, angka, titik, underscore, atau tanda hubung.",
        },
        { status: 400 }
      );
    }

    if (!currentPassword) {
      return NextResponse.json(
        { error: "Masukkan password saat ini untuk konfirmasi perubahan." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Akun admin tidak ditemukan." },
        { status: 404 }
      );
    }

    const validCurrent = await bcrypt.compare(currentPassword, user.password);
    if (!validCurrent) {
      return NextResponse.json(
        { error: "Password saat ini salah." },
        { status: 400 }
      );
    }

    if (username !== user.username) {
      const existing = await prisma.user.findUnique({ where: { username } });
      if (existing && existing.id !== user.id) {
        return NextResponse.json(
          { error: "Username tersebut sudah digunakan." },
          { status: 409 }
        );
      }
    }

    let hashedPassword: string | undefined;
    if (newPassword || confirmPassword) {
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "Password baru minimal 6 karakter." },
          { status: 400 }
        );
      }
      if (newPassword !== confirmPassword) {
        return NextResponse.json(
          { error: "Konfirmasi password baru tidak cocok." },
          { status: 400 }
        );
      }
      hashedPassword = await bcrypt.hash(newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name,
        username,
        ...(hashedPassword ? { password: hashedPassword } : {}),
      },
      select: { id: true, name: true, username: true },
    });

    await setSessionCookie(updated);

    return NextResponse.json({
      ok: true,
      user: updated,
      passwordChanged: Boolean(hashedPassword),
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui akun admin." },
      { status: 500 }
    );
  }
}
