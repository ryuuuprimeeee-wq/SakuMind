import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { CreditHistory } from "@/components/credits/credit-history";

export const metadata: Metadata = {
  title: "Kredit & Penggunaan",
  description: "Lihat saldo kredit dan riwayat penggunaan AI Anda.",
};

export default function CreditsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Paket & Kredit"
        title="Kredit & Penggunaan"
        description="Pantau saldo kredit, pemakaian AI, dan riwayat transaksi Anda. Kredit dihitung di server berdasarkan penggunaan sebenarnya."
      />
      <CreditHistory />
    </div>
  );
}
