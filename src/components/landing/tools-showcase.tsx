import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import { ToolCard } from "@/components/tools/tool-card";
import { buttonVariants } from "@/components/ui/button";
import { tools } from "@/lib/data/tools";
import { cn } from "@/lib/utils";

export function ToolsShowcase() {
  return (
    <section
      id="tools"
      className="relative scroll-mt-24 border-y border-white/[0.05] bg-white/[0.012] py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            align="left"
            eyebrow="Alat AI"
            title={
              <>
                Alat kecil.{" "}
                <span className="text-gradient">Hasil yang nyata.</span>
              </>
            }
            description="Tidak perlu bingung menulis prompt. Setiap alat sudah disiapkan untuk satu tugas, lengkap dengan contoh."
          />
          <Link
            href="/tools"
            className={cn(buttonVariants({ variant: "secondary", size: "md" }), "group shrink-0")}
          >
            Lihat semua alat
            <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} compact />
          ))}
        </div>
      </div>
    </section>
  );
}
