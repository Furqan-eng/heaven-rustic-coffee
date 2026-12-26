import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getCafeSetting } from "@/lib/settings";
import AdminShell from "@/components/AdminShell";
import AdminQrClient from "@/components/AdminQrClient";

export const dynamic = "force-dynamic";

export default async function AdminQrPage() {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }
  const setting = await getCafeSetting();

  return (
    <AdminShell
      userName={session.name}
      logoUrl={setting.logoUrl}
      title="Generator QR Code"
      subtitle="Buat dan unduh QR Code katalog menu untuk dicetak di meja kafe."
    >
      <AdminQrClient
        cafeName={setting.cafeName}
        logoUrl={setting.logoUrl}
        instagramHandle={setting.instagramHandle}
      />
    </AdminShell>
  );
}
