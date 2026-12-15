import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CallToAction() {
  return (
    <section className="bg-surface py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
        <div className="rounded-lg border border-line bg-canvas px-6 py-10 sm:px-10 sm:py-12">
          <div className="max-w-2xl">
            <h2 className="text-[30px] font-semibold leading-[1.15] tracking-[-0.03em] text-ink sm:text-[38px]">
              Coba SakuMind AI untuk tugas berikutnya.
            </h2>
            <p className="mt-4 text-base leading-7 text-muted">
              Mulai dari paket gratis. Tanpa kartu kredit.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className={cn(buttonVariants({ variant: "primary", size: "lg" }))}>
                Buat akun gratis
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/login" className={cn(buttonVariants({ variant: "secondary", size: "lg" }))}>
                Masuk
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
