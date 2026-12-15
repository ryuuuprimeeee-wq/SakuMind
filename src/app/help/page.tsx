import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = {
  title: "Pusat Bantuan",
  description: "Panduan singkat menggunakan SakuMind AI.",
};

const topics = [
  {
    question: "Bagaimana cara mulai menggunakan SakuMind AI?",
    answer: "Buat akun gratis, lalu buka AI Chat atau pilih alat AI sesuai kebutuhan Anda.",
  },
  {
    question: "Apakah SakuMind AI gratis?",
    answer: "Ada paket gratis dengan 2.000 kredit yang diperbarui setiap 24 jam. Paket berbayar belum tersedia saat ini.",
  },
  {
    question: "Bagaimana cara masuk atau mendaftar?",
    answer: "Gunakan halaman Daftar untuk membuat akun dengan email dan kata sandi, lalu masuk melalui halaman Masuk.",
  },
  {
    question: "Saya lupa kata sandi. Apa yang bisa dilakukan?",
    answer: "Jika Anda mengalami kendala masuk, coba pastikan email yang digunakan benar. Untuk bantuan lebih lanjut, hubungi pengembang melalui halaman Tentang.",
  },
  {
    question: "Apakah jawaban AI selalu benar?",
    answer: "Tidak selalu. AI bisa salah atau melewatkan konteks. Periksa kembali informasi penting sebelum digunakan.",
  },
  {
    question: "Apakah data saya aman?",
    answer: "Pesan dan lampiran diproses untuk menjalankan fitur yang Anda minta. Baca Kebijakan Privasi untuk detailnya.",
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <SiteHeader />
      <main id="main">
        <section className="border-b border-line">
          <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 sm:py-20">
            <p className="text-sm font-medium text-accent">Pusat Bantuan</p>
            <h1 className="mt-4 max-w-3xl text-[36px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[48px]">
              Panduan singkat untuk menggunakan SakuMind AI.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted">
              Temukan jawaban untuk pertanyaan umum tentang akun, kredit, dan penggunaan alat AI.
            </p>
          </div>
        </section>

        <section className="border-b border-line bg-surface">
          <div className="mx-auto grid max-w-[1200px] gap-4 px-4 py-12 sm:px-6 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/chat" className="rounded-lg border border-line bg-canvas p-5 hover:border-line-strong">
              <h2 className="text-sm font-semibold text-ink">Mulai chat</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Buka AI Chat dan kirim pertanyaan pertama Anda.</p>
            </Link>
            <Link href="/tools" className="rounded-lg border border-line bg-canvas p-5 hover:border-line-strong">
              <h2 className="text-sm font-semibold text-ink">Pilih alat AI</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Gunakan alat yang sesuai dengan tugas Anda.</p>
            </Link>
            <Link href="/settings" className="rounded-lg border border-line bg-canvas p-5 hover:border-line-strong">
              <h2 className="text-sm font-semibold text-ink">Atur akun</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Kelola profil dan preferensi tampilan.</p>
            </Link>
            <Link href="/privacy" className="rounded-lg border border-line bg-canvas p-5 hover:border-line-strong">
              <h2 className="text-sm font-semibold text-ink">Privasi</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Baca cara SakuMind AI menangani data.</p>
            </Link>
          </div>
        </section>

        <section className="bg-canvas">
          <div className="mx-auto max-w-[800px] px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">Pertanyaan umum</h2>
            <div className="mt-8 border-t border-line">
              {topics.map((topic) => (
                <details key={topic.question} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
                    <span>{topic.question}</span>
                    <span className="text-muted group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="max-w-[62ch] pb-5 text-sm leading-6 text-muted">{topic.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
