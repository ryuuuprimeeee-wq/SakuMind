import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { ProfileSummary } from "@/components/app/profile-summary";

export const metadata: Metadata = {
  title: "Profil Saya",
  description: "Lihat data akun SakuMind AI Anda.",
};

export default function ProfilePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Akun"
        title="Profil Saya"
        description="Lihat data akun yang sedang aktif. Untuk mengganti nama atau kata sandi, buka halaman Pengaturan."
      />
      <ProfileSummary />
    </div>
  );
}
