import type { Metadata } from "next";
import { Suspense } from "react";
import { Sparkles } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ToolsWorkspace } from "@/components/tools/tools-workspace";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Alat AI",
  description: "Ruang percakapan AI dengan banyak spesialisasi: coding, writing, riset, dan produktivitas.",
};

export default function ToolsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Alat AI"
        title="Pilih spesialis, lalu mulai ngobrol."
        description="Satu ruang chat yang konsisten dengan berbagai AI Assistant. Pilih mode sesuai kebutuhan, dari coding sampai belajar dan produktivitas."
        actions={
          <Badge variant="neutral" dot>
            20 spesialisasi
          </Badge>
        }
      />

      <Suspense fallback={<div className="h-[420px] rounded-2xl border border-white/[0.08] bg-surface/50" />}>
        <ToolsWorkspace />
      </Suspense>

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-[10.5px] text-faint">
        <Sparkles className="size-3.5 shrink-0 text-violet-soft" />
        Mengganti mode memulai percakapan baru agar instruksi tiap spesialis tidak tercampur.
      </div>
    </div>
  );
}
