import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { HistoryList } from "@/components/history/history-list";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Riwayat",
  description: "Setiap percakapan, hasil alat, dan ide dalam satu linimasa.",
};

export default function HistoryPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Pustaka Anda"
        title="Riwayat"
        description="Semua yang telah Anda buat, dalam satu linimasa yang tenang. Cari, sematkan bagian terbaik, lalu lanjutkan dari tempat Anda berhenti."
        actions={
          <Link
            href="/chat"
            className={cn(buttonVariants({ variant: "primary", size: "md" }), "group")}
          >
            <Plus className="size-4" />
            Chat baru
          </Link>
        }
      />
      <HistoryList />
    </div>
  );
}
