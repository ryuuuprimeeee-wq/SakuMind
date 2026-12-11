import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";

const highlights = [
  "Satu asisten untuk menulis, belajar, dan membuat kode",
  "8 alat AI dengan pengaturan yang masuk akal",
  "Seluruh riwayat Anda, mudah dicari dan tetap pribadi",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-dvh bg-canvas">
      <div className="flex w-full flex-col lg:w-[54%] xl:w-1/2">
        <header className="flex h-20 shrink-0 items-center justify-between px-5 sm:px-10">
          <Logo href="/" />
          <Link
            href="/"
            className="text-[12px] font-medium text-muted transition-colors hover:text-ink"
          >
            Kembali ke beranda
          </Link>
        </header>

        <main id="main" className="flex flex-1 items-center justify-center px-5 py-6 sm:px-10">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>

        <footer className="flex shrink-0 items-center justify-between px-5 py-6 text-[10.5px] text-faint sm:px-10">
          <span>© 2026 SakuMind AI</span>
          <div className="flex items-center gap-4">
            <Link href="/help" className="transition-colors hover:text-muted">Privasi</Link>
            <Link href="/help" className="transition-colors hover:text-muted">Ketentuan</Link>
          </div>
        </footer>
      </div>

      <aside className="relative hidden flex-1 overflow-hidden border-l border-white/[0.06] bg-[#09090f] lg:block">
        <div className="grid-lines absolute inset-0 opacity-60" aria-hidden="true" />
        <div
          className="absolute -top-32 left-1/2 h-[420px] w-[560px] -translate-x-1/2 rounded-full bg-violet/[0.16] blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="absolute -right-20 bottom-0 size-72 rounded-full bg-blue/[0.1] blur-[100px]"
          aria-hidden="true"
        />

        <div className="relative flex h-full flex-col justify-between p-10 xl:p-14">
          <div>
            <Badge variant="default" dot>
              Asisten AI untuk semua
            </Badge>
            <h2 className="mt-6 max-w-md text-[34px] leading-[1.08] font-semibold tracking-[-0.04em] text-ink xl:text-[40px]">
              Cara yang lebih tenang
              <br />
              <span className="text-gradient">untuk berkarya.</span>
            </h2>
            <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-muted">
              SakuMind AI menyatukan alat, konteks, dan riwayat di satu tempat —
              agar perhatian Anda tetap pada pekerjaan, bukan pada aplikasinya.
            </p>

            <ul className="mt-8 space-y-3">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[12.5px] text-muted">
                  <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border border-violet/25 bg-violet/10 text-violet-soft">
                    <Check className="size-2.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <div className="relative max-w-sm rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-lg bg-linear-to-br from-violet to-blue text-[8px] font-bold text-white">
                  S
                </span>
                <span className="text-[10px] font-medium text-ink">SakuMind</span>
                <span className="ml-auto rounded border border-white/[0.08] px-1.5 py-0.5 text-[8px] text-faint">
                  PRATINJAU
                </span>
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
                Satu ruang kerja untuk chat, delapan alat AI yang fokus, dan
                riwayat yang bisa Anda buka kembali kapan saja.
              </p>
            </div>

            <div className="flex items-center gap-2 text-[10px] text-faint">
              <Sparkles className="size-3 text-violet-soft" />
              Gratis untuk memulai · 2.000 kredit setiap 24 jam
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
