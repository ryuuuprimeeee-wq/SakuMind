import Link from "next/link";
import { ArrowLeft, LayoutDashboard } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="noise-overlay relative flex min-h-dvh flex-col overflow-hidden bg-canvas">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="grid-lines absolute inset-0 opacity-60" />
        <div className="absolute top-1/2 left-1/2 h-[420px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet/[0.12] blur-[120px]" />
      </div>

      <header className="relative z-10 flex h-20 items-center px-5 sm:px-8">
        <Logo href="/" />
      </header>

      <main id="main" className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-20 text-center">
        <p className="font-mono text-[11px] tracking-[0.3em] text-faint uppercase">Error 404</p>
        <h1 className="mt-4 text-[84px] leading-none font-semibold tracking-[-0.07em] text-gradient sm:text-[120px]">
          404
        </h1>
        <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.03em] text-ink sm:text-[28px]">
          Halaman ini terlepas dari saku.
        </h2>
        <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-muted">
          Tautannya mungkin sudah lama, atau halaman telah dipindahkan. Ruang kerja
          Anda tetap ada di tempat semula.
        </p>
        <div className="mt-7 flex flex-col items-center gap-2.5 sm:flex-row">
          <Link href="/" className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}>
            <ArrowLeft className="size-4" />
            Kembali ke beranda
          </Link>
          <Link
            href="/dashboard"
            className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "w-full sm:w-auto")}
          >
            <LayoutDashboard className="size-4" />
            Buka Dashboard
          </Link>
        </div>
      </main>

      <footer className="relative z-10 pb-8 text-center text-[10px] text-faint">
        SakuMind AI Â· Asisten AI untuk Semua
      </footer>
    </div>
  );
}

