import Link from "next/link";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { AppPreview } from "@/components/landing/app-preview";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-24">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[820px] overflow-hidden" aria-hidden="true">
        <div className="grid-lines absolute inset-0 opacity-80" />
        <div className="absolute top-[-300px] left-1/2 h-[620px] w-[1100px] -translate-x-1/2 rounded-[50%] bg-violet/[0.14] blur-[130px]" />
        <div className="absolute top-[40px] left-[62%] size-[380px] rounded-full bg-blue/[0.09] blur-[110px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-canvas" />
      </div>

      <div className="relative mx-auto w-full max-w-[1180px] px-5 text-center sm:px-8">
        <div className="animate-fade-up [animation-delay:40ms]">
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.035] py-1 pr-3 pl-1 text-[11.5px] font-medium text-muted shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-sm transition-colors hover:border-white/[0.18] hover:text-ink"
          >
            <span className="flex items-center gap-1 rounded-full border border-violet/30 bg-violet/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-violet-soft">
              <Sparkles className="size-2.5" />
              BARU
            </span>
            SakuMind AI 2.0 sudah hadir
            <ArrowRight className="size-3 text-faint transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <h1 className="animate-fade-up mx-auto mt-7 max-w-3xl text-balance text-[44px] leading-[0.98] font-semibold tracking-[-0.05em] text-ink [animation-delay:90ms] sm:text-[66px] lg:text-[78px]">
          Asisten AI
          <br />
          <span className="text-gradient">untuk semua.</span>
        </h1>

        <p className="animate-fade-up mx-auto mt-6 max-w-xl text-pretty text-[15px] leading-relaxed text-muted [animation-delay:150ms] sm:text-[16.5px]">
          Bertanya, belajar, dan menemukan solusi dalam satu tempat. Satu asisten
          yang membantu menulis, memahami materi, dan menyelesaikan tugas harian —
          dengan bahasa yang mudah dimengerti.
        </p>

        <div className="animate-fade-up mt-8 flex flex-col items-center justify-center gap-2.5 [animation-delay:210ms] sm:flex-row">
          <Link
            href="/register"
            className={cn(buttonVariants({ size: "lg" }), "group w-full sm:w-auto")}
          >
            Mulai gratis
            <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "group w-full sm:w-auto",
            )}
          >
            <span className="flex size-5 items-center justify-center rounded-full bg-white/[0.08]">
              <Play className="size-2.5 fill-current" />
            </span>
            Masuk
          </Link>
        </div>

        <p className="animate-fade-up mt-4 text-[11.5px] text-faint [animation-delay:250ms]">
          2.000 kredit gratis · Tanpa kartu kredit · Bisa berhenti kapan saja
        </p>

        <div className="animate-fade-up mt-9 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 [animation-delay:300ms]">
          {["8 alat AI siap pakai", "Chat untuk ide harian", "Riwayat yang mudah dicari"].map(
            (item) => (
              <span key={item} className="flex items-center gap-2 text-[11.5px] text-muted">
                <span className="size-1 rounded-full bg-violet-soft" />
                {item}
              </span>
            ),
          )}
        </div>

        <div className="animate-fade-up [animation-delay:360ms]">
          <AppPreview />
        </div>
      </div>
    </section>
  );
}
