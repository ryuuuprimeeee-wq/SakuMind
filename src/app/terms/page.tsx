import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = {
  title: "Ketentuan Layanan",
  description: "Ketentuan layanan SakuMind AI.",
};

export default function TermsPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-[800px] px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-sm font-medium text-accent">Legal</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Ketentuan layanan</h1>
        <p className="mt-4 text-base leading-7 text-muted">
          Dengan menggunakan SakuMind AI, Anda setuju pada ketentuan berikut.
        </p>

        <div className="mt-10 space-y-8 text-sm leading-7 text-muted">
          <section>
            <h2 className="text-lg font-semibold text-ink">Penggunaan layanan</h2>
            <p className="mt-2">Gunakan SakuMind AI secara wajar dan bertanggung jawab. Jangan menggunakan layanan untuk aktivitas yang melanggar hukum atau merugikan orang lain.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-ink">Akurasi hasil AI</h2>
            <p className="mt-2">Hasil AI dapat keliru atau tidak lengkap. Periksa kembali informasi penting sebelum digunakan untuk keputusan akademik, pekerjaan, atau hal penting lainnya.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-ink">Akun dan akses</h2>
            <p className="mt-2">Anda bertanggung jawab menjaga akses ke akun Anda. Kami dapat membatasi akses jika terjadi penyalahgunaan.</p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-ink">Perubahan layanan</h2>
            <p className="mt-2">Fitur dan ketentuan dapat diperbarui seiring pengembangan produk.</p>
          </section>
          <p className="text-faint">Terakhir diperbarui: 2026.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
