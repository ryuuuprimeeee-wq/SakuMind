import type { Metadata } from "next";
import { Suspense } from "react";
import { Info } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { ToolsWorkspace } from "@/components/tools/tools-workspace";
import { Badge } from "@/components/ui/badge";
import { tools } from "@/lib/data/tools";

export const metadata: Metadata = {
  title: "Alat AI",
  description: "Alat AI untuk menulis, belajar, menerjemahkan, dan menyelesaikan tugas sehari-hari.",
};

export default function ToolsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Alat AI"
        title="Pilih alat, lalu mulai bekerja."
        description="Setiap alat punya fokus yang berbeda. Pilih yang sesuai dengan tugas Anda."
        actions={<Badge variant="neutral">{tools.length} alat</Badge>}
      />

      <Suspense fallback={<div className="h-[420px] rounded-lg border border-line bg-surface" />}>
        <ToolsWorkspace />
      </Suspense>

      <div className="mt-4 flex items-center gap-2 rounded-lg border border-line bg-surface px-4 py-3 text-sm text-muted">
        <Info className="size-4 shrink-0 text-faint" />
        Mengganti alat akan memulai percakapan baru agar konteks tetap jelas.
      </div>
    </div>
  );
}
