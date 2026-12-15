import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Kebijakan privasi SakuMind AI.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-[800px] px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-sm font-medium text-accent">Legal</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Kebijakan privasi</h1>
        <p className="mt-4 text-base leading-7 text-muted">
          Halaman ini menjelaskan bagaimana SakuMind AI menangani data saat Anda menggunakan layanan.
        </p>

        <div className="mt-10 space-y-8 text-sm leading-7 text-muted">
          <section>
            <h2 className="text-lg font-semibold text-ink">Data yang Anda berikan</h2>
            <p className="mt-2">Saat menggunakan SakuMind AI, Anda dapat mengirim pesan, lampiran file, dan informasi akun seperti nama serta alamat email saat mendaftar atau masuk.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-ink">Penggunaan data</h2>
            <p className="mt-2">Data digunakan untuk menjalankan fitur yang Anda minta, seperti memproses percakapan AI, menyimpan riwayat chat, mengelola akun, dan menghitung penggunaan kredit.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-ink">Penyimpanan dan keamanan</h2>
            <p className="mt-2">Kami berupaya menyimpan data secara aman. Namun, jangan mengunggah informasi yang sangat sensitif jika tidak diperlukan.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-ink">Kontak</h2>
            <p className="mt-2">Jika Anda memiliki pertanyaan tentang privasi, hubungi pengembang melalui halaman Tentang.</p>
          </section>
          <p className="text-faint">Terakhir diperbarui: 2026.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
