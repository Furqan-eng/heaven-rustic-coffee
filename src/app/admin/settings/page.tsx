import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getCafeSetting } from "@/lib/settings";
import AdminShell from "@/components/AdminShell";
import AdminSettingsClient from "@/components/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [setting, user] = await Promise.all([
    getCafeSetting(),
    prisma.user.findUnique({
      where: { id: session.userId },
      select: { name: true, username: true },
    }),
  ]);

  const initialAccount = {
    name: user?.name || session.name,
    username: user?.username || session.username,
  };

  return (
    <AdminShell
      userName={initialAccount.name}
      logoUrl={setting.logoUrl}
      title="Pengaturan Website"
      subtitle="Ubah logo, foto banner hero, informasi kafe, nomor WhatsApp, serta akun login admin."
    >
      <AdminSettingsClient
        initialSetting={setting}
        initialAccount={initialAccount}
      />
    </AdminShell>
  );
}
