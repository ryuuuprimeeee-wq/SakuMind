import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsTabs } from "@/components/settings/settings-tabs";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Pengaturan",
  description: "Kelola profil, tampilan, notifikasi, dan paket SakuMind AI Anda.",
};

export default function SettingsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Akun"
        title="Pengaturan"
        description="Buat SakuMind AI terasa seperti milik Anda. Profil, tampilan, notifikasi, dan paket — semuanya di satu tempat."
        actions={
          <Badge variant="neutral" dot>
            Pratinjau lokal
          </Badge>
        }
      />
      <SettingsTabs />
    </div>
  );
}
