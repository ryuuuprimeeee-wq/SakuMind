import Link from "next/link";
import { ArrowRight, Code2, PenLine, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CallToAction() {
  return (
    <section className="relative px-5 pb-20 sm:px-8 sm:pb-28">
      <div className="relative mx-auto w-full max-w-[1180px] overflow-hidden rounded-[28px] border border-violet/20 bg-linear-to-b from-violet/[0.16] via-surface to-blue/[0.08] px-6 py-14 text-center shadow-[0_40px_120px_-50px_rgba(139,92,246,0.5)] sm:px-12 sm:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="grid-lines absolute inset-0 opacity-50" />
          <div className="absolute -top-24 left-1/2 h-56 w-[520px] -translate-x-1/2 rounded-full bg-violet/25 blur-[90px]" />
          <div className="absolute -right-20 -bottom-24 size-64 rounded-full bg-blue/15 blur-[80px]" />
        </div>

        <div className="relative mx-auto max-w-2xl">
          <span className="mx-auto flex size-11 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-violet-soft shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
            <Sparkles className="size-5" />
          </span>
          <h2 className="mt-6 text-balance text-[32px] leading-[1.05] font-semibold tracking-[-0.045em] text-ink sm:text-[46px]">
            Beri ide Anda tempat yang
            <br className="hidden sm:block" /> lebih tenang untuk tumbuh.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[14px] leading-relaxed text-muted sm:text-[15px]">
            Satu ruang kerja untuk menulis, berpikir, dan berkarya seperti
            biasanya. Mulai gratis — bawa ambisi Anda sendiri.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            <Link
              href="/register"
              className={cn(buttonVariants({ size: "lg" }), "group w-full sm:w-auto")}
            >
              Buat akun gratis
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "w-full sm:w-auto")}
            >
              Masuk
            </Link>
          </div>
          <p className="mt-4 text-[11px] text-faint">
            Paket gratis selamanya · 2.000 kredit setiap 24 jam · Tanpa kartu kredit
          </p>
        </div>

        <div
          aria-hidden="true"
          className="absolute top-10 left-8 hidden rotate-[-8deg] items-center gap-2 rounded-xl border border-white/[0.08] bg-black/30 p-2.5 backdrop-blur-sm lg:flex"
        >
          <span className="flex size-7 items-center justify-center rounded-lg border border-violet/20 bg-violet/10 text-violet-soft">
            <PenLine className="size-3.5" />
          </span>
          <span className="text-left">
            <span className="block text-[9px] font-medium text-ink">AI Writer</span>
            <span className="block text-[8px] text-faint">Email peluncuran</span>
          </span>
        </div>
        <div
          aria-hidden="true"
          className="absolute right-10 bottom-12 hidden rotate-[7deg] items-center gap-2 rounded-xl border border-white/[0.08] bg-black/30 p-2.5 backdrop-blur-sm lg:flex"
        >
          <span className="flex size-7 items-center justify-center rounded-lg border border-blue/20 bg-blue/10 text-blue-soft">
            <Code2 className="size-3.5" />
          </span>
          <span className="text-left">
            <span className="block text-[9px] font-medium text-ink">Code Assistant</span>
            <span className="block text-[8px] text-faint">2 masalah ditemukan</span>
          </span>
        </div>
      </div>
    </section>
  );
}
