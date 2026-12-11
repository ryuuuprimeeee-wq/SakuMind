import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  Lock,
  School,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "SakuMind AI adalah asisten AI gratis untuk semua. Dikembangkan oleh Syahrul Ramadhan.",
  authors: [{ name: "Syahrul Ramadhan" }],
};

const audiences = [
  {
    icon: School,
    title: "Pelajar",
    description: "Membantu memahami pelajaran dan menyusun tugas dengan bahasa yang mudah.",
  },
  {
    icon: GraduationCap,
    title: "Mahasiswa",
    description: "Meringkas materi, menyiapkan presentasi, dan belajar lebih terarah.",
  },
  {
    icon: Briefcase,
    title: "Pekerja",
    description: "Menulis email, merapikan laporan, dan menyelesaikan tugas harian lebih cepat.",
  },
  {
    icon: Store,
    title: "Pengusaha",
    description: "Membuat promosi, membalas pelanggan, dan menyusun ide usaha.",
  },
  {
    icon: Users,
    title: "Masyarakat umum",
    description: "Bertanya apa saja tanpa perlu mempelajari istilah teknis.",
  },
];

const values = [
  {
    icon: Lightbulb,
    title: "Sederhana",
    description:
      "Tidak perlu belajar prompt rumit. Tulis pertanyaan seperti biasa, sisanya biar SakuMind membantu.",
  },
  {
    icon: HeartHandshake,
    title: "Jujur",
    description:
      "Kami tidak menampilkan fitur palsu. Jika sesuatu masih dalam pengembangan, kami beri tahu dengan jelas.",
  },
  {
    icon: Lock,
    title: "Aman",
    description:
      "Akun dilindungi autentikasi Supabase. Percakapan pribadi dan tidak dipakai untuk melatih model publik.",
  },
];

export default function AboutPage() {
  return (
    <div className="relative min-h-dvh overflow-x-clip bg-canvas">
      <SiteHeader />
      <main id="main" className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[720px] overflow-hidden" aria-hidden="true">
          <div className="grid-lines absolute inset-0 opacity-60" />
          <div className="absolute -top-44 left-1/2 h-[520px] w-[920px] -translate-x-1/2 rounded-[50%] bg-violet/[0.14] blur-[130px]" />
          <div className="absolute top-32 right-[10%] size-72 rounded-full bg-blue/[0.08] blur-[100px]" />
        </div>

        <section className="relative mx-auto w-full max-w-[1180px] px-5 pt-32 pb-16 text-center sm:px-8 sm:pt-40">
          <Badge variant="neutral" dot>
            Tentang Kami
          </Badge>
          <h1 className="mx-auto mt-5 text-[42px] leading-[0.98] font-semibold tracking-[-0.05em] text-ink sm:text-[64px]">
            SakuMind <span className="text-gradient">AI</span>
          </h1>
          <p className="mt-3 text-[14px] font-medium tracking-[0.02em] text-violet-soft">
            Asisten AI untuk Semua
          </p>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-[14.5px] leading-relaxed text-muted sm:text-[16px]">
            Bertanya, belajar, dan menemukan solusi dalam satu tempat. SakuMind AI
            dibuat agar teknologi AI terasa mudah dipakai oleh siapa saja — bukan
            hanya mereka yang paham istilah teknis.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
            <Link href="/register" className={cn(buttonVariants({ size: "lg" }), "group w-full sm:w-auto")}>
              Mulai gratis
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/help"
              className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "w-full sm:w-auto")}
            >
              Pusat bantuan
            </Link>
          </div>
        </section>

        <section className="relative border-y border-white/[0.05] bg-white/[0.012]">
          <div className="mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="text-[10.5px] font-medium tracking-[0.14em] text-violet-soft/80 uppercase">
                  Misi kami
                </p>
                <h2 className="mt-3 text-[28px] leading-[1.1] font-semibold tracking-[-0.035em] text-ink sm:text-[36px]">
                  Membuat AI terasa <span className="text-gradient">biasa saja.</span>
                </h2>
                <p className="mt-4 text-[13.5px] leading-relaxed text-muted">
                  Banyak orang ingin mencoba AI, tetapi bingung harus mulai dari mana.
                  SakuMind AI menghadirkan satu ruang kerja yang tenang: tanya jawab,
                  alat bantu yang jelas, dan riwayat yang mudah ditemukan.
                </p>
                <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
                  Tidak ada istilah rumit, tidak ada janji berlebihan. Fokus kami
                  sederhana: membantu Anda belajar, menulis, dan menyelesaikan
                  pekerjaan sehari-hari dengan lebih ringan.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { value: "8", label: "alat AI siap pakai" },
                  { value: "2.000", label: "kredit gratis setiap 24 jam" },
                  { value: "1", label: "ruang kerja untuk semua tugas" },
                  { value: "0", label: "biaya untuk memulai" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/[0.07] bg-surface/60 p-5"
                  >
                    <p className="text-[30px] leading-none font-semibold tracking-[-0.04em] text-ink tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-2 text-[11px] leading-relaxed text-faint">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="relative mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-[10.5px] font-medium tracking-[0.14em] text-violet-soft/80 uppercase">
              Untuk siapa
            </p>
            <h2 className="mt-3 text-[28px] leading-[1.1] font-semibold tracking-[-0.035em] text-ink sm:text-[36px]">
              Dibuat untuk kebutuhan sehari-hari.
            </h2>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {audiences.map((audience) => (
              <div
                key={audience.title}
                className="rounded-2xl border border-white/[0.07] bg-surface/60 p-5 transition-colors hover:border-white/[0.13]"
              >
                <span className="flex size-9 items-center justify-center rounded-xl border border-violet/20 bg-violet/10 text-violet-soft">
                  <audience.icon className="size-4" />
                </span>
                <h3 className="mt-3 text-[13px] font-semibold text-ink">{audience.title}</h3>
                <p className="mt-1.5 text-[11px] leading-relaxed text-faint">
                  {audience.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="relative border-y border-white/[0.05] bg-white/[0.012]">
          <div className="mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-[10.5px] font-medium tracking-[0.14em] text-violet-soft/80 uppercase">
                Prinsip kami
              </p>
              <h2 className="mt-3 text-[28px] leading-[1.1] font-semibold tracking-[-0.035em] text-ink sm:text-[36px]">
                Tiga hal yang tidak kami kompromikan.
              </h2>
            </div>
            <div className="mt-8 grid gap-3 md:grid-cols-3">
              {values.map((value) => (
                <div
                  key={value.title}
                  className="rounded-2xl border border-white/[0.07] bg-surface/60 p-6"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.04] text-violet-soft">
                    <value.icon className="size-4" />
                  </span>
                  <h3 className="mt-4 text-[15px] font-semibold text-ink">{value.title}</h3>
                  <p className="mt-2 text-[12px] leading-relaxed text-muted">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative mx-auto w-full max-w-[1180px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="relative overflow-hidden rounded-3xl border border-violet/15 bg-linear-to-br from-violet/[0.12] via-surface to-blue/[0.06] p-6 sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-10 size-64 rounded-full bg-violet/15 blur-[80px]"
            />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
              <span className="flex size-20 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-linear-to-br from-violet/80 to-blue/60 text-[24px] font-semibold text-white shadow-[0_8px_30px_-10px_rgba(139,92,246,0.7)]">
                SR
              </span>
              <div className="min-w-0">
                <p className="text-[10.5px] font-medium tracking-[0.14em] text-violet-soft/80 uppercase">
                  Identitas pembuat
                </p>
                <h2 className="mt-2 text-[24px] font-semibold tracking-[-0.03em] text-ink sm:text-[30px]">
                  Dikembangkan oleh Syahrul Ramadhan
                </h2>
                <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted">
                  SakuMind AI dirancang dan dikembangkan secara mandiri oleh Syahrul
                  Ramadhan. Tujuannya sederhana: menghadirkan asisten AI yang mudah
                  dipahami dan berguna bagi pelajar, mahasiswa, pekerja, pengusaha,
                  serta masyarakat umum di Indonesia.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-[10.5px] text-faint">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1">
                    <Sparkles className="size-3 text-violet-soft" />
                    Perancang produk
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1">
                    <ShieldCheck className="size-3 text-emerald-300" />
                    Pengembang
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="relative px-5 pb-20 sm:px-8 sm:pb-24">
          <div className="mx-auto flex max-w-[820px] flex-col items-center rounded-3xl border border-white/[0.07] bg-surface/50 px-6 py-10 text-center">
            <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink sm:text-[30px]">
              Siap mencoba SakuMind AI?
            </h2>
            <p className="mt-2 max-w-md text-[12.5px] leading-relaxed text-muted">
              Gratis, tanpa kartu kredit. Mulai dari satu pertanyaan sederhana.
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/register" className={cn(buttonVariants({ size: "md" }), "group")}>
                Buat akun gratis
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link href="/login" className={buttonVariants({ variant: "secondary", size: "md" })}>
                Masuk
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
