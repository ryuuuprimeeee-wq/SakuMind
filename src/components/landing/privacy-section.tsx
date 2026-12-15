import Link from "next/link";

export function PrivacySection() {
  return (
    <section className="border-b border-line bg-canvas py-20 sm:py-24">
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-accent">Privasi & data</p>
          <h2 className="mt-3 text-[30px] font-semibold leading-[1.15] tracking-[-0.03em] text-ink sm:text-[38px]">
            Jelas tentang data yang Anda kirim.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted">
            SakuMind AI memproses pesan dan lampiran untuk menghasilkan jawaban. Hindari mengunggah informasi sensitif yang tidak perlu.
          </p>
          <Link href="/privacy" className="mt-6 inline-flex text-sm font-medium text-accent hover:text-accent-ink">
            Baca kebijakan privasi
          </Link>
        </div>

        <div className="grid gap-px rounded-lg border border-line bg-line sm:grid-cols-2">
          <div className="bg-surface p-5">
            <h3 className="text-sm font-semibold text-ink">Yang diproses</h3>
            <p className="mt-2 text-sm leading-6 text-muted">Pesan, lampiran yang Anda kirim, dan konteks percakapan yang dibutuhkan untuk memberi jawaban.</p>
          </div>
          <div className="bg-surface p-5">
            <h3 className="text-sm font-semibold text-ink">Akun</h3>
            <p className="mt-2 text-sm leading-6 text-muted">Email dan data akun digunakan untuk masuk, menyimpan riwayat chat, dan mengelola kredit.</p>
          </div>
          <div className="bg-surface p-5">
            <h3 className="text-sm font-semibold text-ink">Kontrol Anda</h3>
            <p className="mt-2 text-sm leading-6 text-muted">Anda bisa memilih apa yang dikirim ke AI. Periksa kembali hasil sebelum digunakan untuk hal penting.</p>
          </div>
          <div className="bg-surface p-5">
            <h3 className="text-sm font-semibold text-ink">Catatan</h3>
            <p className="mt-2 text-sm leading-6 text-muted">Hasil AI bisa keliru. Gunakan sebagai bantuan, bukan pengganti penilaian manusia.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
