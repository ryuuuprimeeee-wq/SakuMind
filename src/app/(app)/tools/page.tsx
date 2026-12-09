import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ToolsExplorer } from "@/components/tools/tools-explorer";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Alat AI",
  description: "Alat AI fokus untuk menulis, kode, desain, dan pekerjaan sehari-hari.",
};

export default function ToolsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Alat AI"
        title="Mulai dengan alat yang tepat."
        description="Setiap alat dibuat untuk satu tugas tertentu — dengan input yang jelas, kontrol nada, dan awal yang memudahkan halaman kosong."
        actions={
          <Badge variant="neutral" dot>
            Pratinjau · 8 alat
          </Badge>
        }
      />
      <ToolsExplorer />
      <div className="mt-8 flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-[10.5px] text-faint">
        <Sparkles className="size-3.5 shrink-0 text-violet-soft" />
        Hasil alat masih berupa contoh untuk saat ini. Tahap berikutnya akan
        menghubungkan setiap alat ke model langsung dan menyimpan hasilnya ke
        Riwayat.
      </div>
    </div>
  );
}
