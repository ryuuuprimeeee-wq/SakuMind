import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Tentang SakuMind AI, asisten AI berbahasa Indonesia untuk belajar dan bekerja.",
  authors: [{ name: "Syahrul Ramadhan" }],
};

const audiences = [
  { title: "Pelajar", description: "Memahami pelajaran dan menyusun tugas dengan bahasa yang jelas." },
  { title: "Mahasiswa", description: "Meringkas materi, membuat draf, dan menyiapkan presentasi." },
  { title: "Pekerja", description: "Menulis email, merapikan dokumen, dan menyelesaikan tugas harian." },
  { title: "Umum", description: "Bertanya dan mencari jawaban tanpa perlu istilah teknis." },
];

export default function AboutPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <SiteHeader />
      <main id="main">
        <section className="border-b border-line">
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20">
            <p className="text-sm font-medium text-accent">Tentang SakuMind AI</p>
            <h1 className="mt-4 max-w-3xl text-[36px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[48px]">
              Asisten AI yang dibuat untuk dipakai sehari-hari.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-[17px]">
              SakuMind AI membantu orang menulis, memahami materi, dan menyelesaikan tugas dalam Bahasa Indonesia. Fokusnya sederhana: alat yang jelas, hasil yang bisa dipakai, dan pengalaman yang tidak rumit.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className={cn(buttonVariants({ variant: "primary", size: "lg" }))}>
                Mulai gratis
                <ArrowRight className="size-4" />
              </Link>
              <Link href="/help" className={cn(buttonVariants({ variant: "secondary", size: "lg" }))}>
                Pusat bantuan
              </Link>
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-surface">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Untuk siapa</h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-muted">
                SakuMind AI dirancang untuk orang yang ingin bantuan cepat tanpa harus belajar cara memakai AI terlebih dulu.
              </p>
            </div>
            <div className="grid gap-px rounded-lg border border-line bg-line sm:grid-cols-2">
              {audiences.map((item) => (
                <div key={item.title} className="bg-surface p-5">
                  <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-line">
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Prinsip</h2>
              <div className="mt-8 space-y-6">
                <div className="border-t border-line pt-5">
                  <h3 className="text-base font-semibold text-ink">Jelas</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">Bahasa antarmuka dibuat sederhana agar mudah dipahami pelajar sampai pekerja.</p>
                </div>
                <div className="border-t border-line pt-5">
                  <h3 className="text-base font-semibold text-ink">Berguna</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">Setiap alat punya tujuan yang spesifik: menulis, merangkum, menerjemahkan, belajar, dan lainnya.</p>
                </div>
                <div className="border-t border-line pt-5">
                  <h3 className="text-base font-semibold text-ink">Jujur</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">Hasil AI bisa keliru. SakuMind AI dirancang sebagai alat bantu, bukan pengganti pemeriksaan manusia.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-surface">
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6">
            <div className="rounded-lg border border-line bg-canvas p-6 sm:p-8">
              <p className="text-sm font-medium text-accent">Pembuat</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink">Dikembangkan oleh Syahrul Ramadhan</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
                SakuMind AI dirancang dan dikembangkan oleh Syahrul Ramadhan untuk menghadirkan asisten AI yang mudah dipahami dan berguna bagi pengguna di Indonesia.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
