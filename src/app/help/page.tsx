import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, KeyRound, LifeBuoy, MessageSquare, Sparkles, UserCog } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pusat Bantuan",
  description: "Panduan singkat menggunakan SakuMind AI untuk bertanya, belajar, dan berkarya.",
};

const quickLinks = [
  {
    icon: MessageSquare,
    title: "Mulai bertanya",
    description: "Buka AI Chat dan tulis pertanyaan seperti sedang berbicara dengan teman.",
    href: "/chat",
    label: "Buka AI Chat",
  },
  {
    icon: Sparkles,
    title: "Gunakan alat AI",
    description: "Pilih alat yang sesuai: menulis, merangkum, menerjemahkan, atau belajar.",
    href: "/tools",
    label: "Lihat alat",
  },
  {
    icon: UserCog,
    title: "Atur akun",
    description: "Ubah nama, kata sandi, tampilan, dan preferensi notifikasi.",
    href: "/settings",
    label: "Buka pengaturan",
  },
  {
    icon: BookOpen,
    title: "Kenali SakuMind AI",
    description: "Pelajari tujuan, nilai, dan siapa di balik SakuMind AI.",
    href: "/about",
    label: "Tentang Kami",
  },
];

const topics = [
  {
    icon: KeyRound,
    question: "Bagaimana cara masuk atau mendaftar?",
    answer:
      "Buka halaman Daftar untuk membuat akun dengan email dan kata sandi. Setelah mendaftar, periksa kotak masuk email untuk mengonfirmasi akun, lalu masuk melalui halaman Masuk. Jika email konfirmasi tidak ditemukan, periksa folder spam.",
  },
  {
    icon: LifeBuoy,
    question: "Saya lupa kata sandi. Apa yang harus dilakukan?",
    answer:
      "Untuk saat ini, pemulihan kata sandi dilakukan melalui email yang terdaftar. Fitur atur ulang kata sandi otomatis akan ditambahkan pada pembaruan berikutnya. Sementara itu, pastikan Anda menggunakan email yang benar saat mendaftar.",
  },
  {
    icon: Sparkles,
    question: "Apakah SakuMind AI gratis?",
    answer:
      "Ya. Paket Gratis memberi Anda 2.000 kredit yang direset otomatis setiap 24 jam tanpa kartu kredit. Kredit dipakai saat Anda mengirim permintaan ke AI. Peningkatan paket akan tersedia pada tahap berikutnya.",
  },
  {
    icon: BookOpen,
    question: "Apakah jawaban AI selalu benar?",
    answer:
      "Tidak selalu. AI bisa keliru atau melewatkan konteks. Selalu periksa kembali informasi penting, terutama untuk tugas sekolah, kesehatan, keuangan, atau keputusan besar.",
  },
  {
    icon: UserCog,
    question: "Apakah data saya dipakai untuk melatih model?",
    answer:
      "Tidak. Percakapan Anda bersifat pribadi dan tidak digunakan untuk melatih model publik. Riwayat saat ini tersimpan lokal di browser Anda dan belum tersinkron ke basis data.",
  },
  {
    icon: MessageSquare,
    question: "Mengapa balasan chat masih berupa contoh?",
    answer:
      "Tahap ini berfokus pada fondasi aplikasi dan autentikasi. Balasan chat serta hasil alat AI masih berupa pratinjau. Integrasi model AI langsung akan hadir pada tahap berikutnya.",
  },
];

export default function HelpPage() {
  return (
    <div className="relative min-h-dvh overflow-x-clip bg-canvas">
      <SiteHeader />
      <main id="main" className="relative">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden" aria-hidden="true">
          <div className="grid-lines absolute inset-0 opacity-60" />
          <div className="absolute -top-40 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-[50%] bg-violet/[0.12] blur-[120px]" />
        </div>

        <section className="relative mx-auto w-full max-w-[1180px] px-5 pt-32 pb-12 sm:px-8 sm:pt-40">
          <Badge variant="neutral" dot>
            Pusat Bantuan
          </Badge>
          <h1 className="mt-5 max-w-2xl text-[34px] leading-[1.05] font-semibold tracking-[-0.045em] text-ink sm:text-[48px]">
            Ada yang bisa <span className="text-gradient">kami bantu?</span>
          </h1>
          <p className="mt-4 max-w-xl text-[14px] leading-relaxed text-muted sm:text-[15px]">
            Panduan singkat untuk memulai, mengatur akun, dan memahami cara kerja
            SakuMind AI. Tidak perlu istilah teknis.
          </p>
        </section>

        <section className="relative mx-auto w-full max-w-[1180px] px-5 pb-14 sm:px-8">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {quickLinks.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group flex flex-col rounded-2xl border border-white/[0.07] bg-surface/60 p-4 transition-colors hover:border-white/[0.14] hover:bg-surface-2/70"
              >
                <span className="flex size-9 items-center justify-center rounded-xl border border-violet/20 bg-violet/10 text-violet-soft">
                  <item.icon className="size-4" />
                </span>
                <p className="mt-2.5 text-[12.5px] font-medium text-ink">{item.title}</p>
                <p className="mt-1 flex-1 text-[10.5px] leading-relaxed text-faint">
                  {item.description}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[10.5px] font-medium text-muted transition-colors group-hover:text-violet-soft">
                  {item.label}
                  <ArrowUpRight className="size-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="relative border-t border-white/[0.05] bg-white/[0.012]">
          <div className="mx-auto w-full max-w-[820px] px-5 py-14 sm:px-8 sm:py-20">
            <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-ink sm:text-[30px]">
              Pertanyaan yang sering diajukan
            </h2>
            <p className="mt-2 text-[13px] text-muted">
              Kalau jawabannya belum ada di sini, buka AI Chat dan tanyakan langsung.
            </p>

            <div className="mt-8 space-y-2">
              {topics.map((topic) => (
                <details
                  key={topic.question}
                  className="group rounded-xl border border-white/[0.07] bg-surface/50 transition-colors hover:border-white/[0.12]"
                >
                  <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 [&::-webkit-details-marker]:hidden">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-violet-soft">
                      <topic.icon className="size-3.5" />
                    </span>
                    <span className="flex-1 text-[12.5px] font-medium text-ink">
                      {topic.question}
                    </span>
                    <span className="text-faint transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="px-4 pb-4 pl-15 text-[11.5px] leading-relaxed text-muted">
                    {topic.answer}
                  </p>
                </details>
              ))}
            </div>

            <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-violet/15 bg-linear-to-br from-violet/[0.1] via-surface to-blue/[0.05] p-6 text-center">
              <p className="text-[13px] font-medium text-ink">Masih butuh bantuan?</p>
              <p className="max-w-sm text-[11px] leading-relaxed text-faint">
                Mulai percakapan dengan asisten AI SakuMind untuk pertanyaan sehari-hari.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Link href="/chat" className={buttonVariants({ size: "sm" })}>
                  Buka AI Chat
                </Link>
                <Link
                  href="/about"
                  className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
                >
                  Tentang Kami
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
