import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ToolsWorkspace } from "@/components/tools/tools-workspace";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Alat AI",
  description: "Ruang percakapan AI dengan mode Programmer, Writer, Researcher, dan General Assistant.",
};

export default function ToolsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Alat AI"
        title="Satu ruang kerja, banyak mode."
        description="Pilih mode yang sesuai, lalu ngobrol seperti biasa. SakuMind menyesuaikan gaya jawabannya untuk coding, menulis, riset, atau kebutuhan umum."
        actions={
          <Badge variant="neutral" dot>
            4 mode aktif
          </Badge>
        }
      />

      <ToolsWorkspace />

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-[10.5px] text-faint">
        <Sparkles className="size-3.5 shrink-0 text-violet-soft" />
        Pilih mode di atas sebelum mulai. Riwayat percakapan alat ini tersimpan selama sesi halaman ini.
      </div>
    </div>
  );
}
