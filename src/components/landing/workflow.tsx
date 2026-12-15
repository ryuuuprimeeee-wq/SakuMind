const steps = [
  {
    number: "01",
    title: "Pilih alat atau mulai chat",
    description:
      "Tulis pertanyaan di AI Chat, atau buka alat yang sesuai seperti AI Writer, AI Document, atau Code Assistant.",
    exampleLabel: "Contoh input",
    example:
      "Ringkas catatan kuliah ini jadi 5 poin utama dan 3 istilah yang perlu saya pelajari lagi.",
  },
  {
    number: "02",
    title: "Kirim konteks yang Anda punya",
    description:
      "Tambahkan teks, pertanyaan, atau lampiran dokumen. Anda bisa melanjutkan percakapan untuk memperjelas hasil.",
    exampleLabel: "Lampiran",
    example: "catatan-biologi.pdf · 6 halaman",
  },
  {
    number: "03",
    title: "Gunakan hasilnya",
    description:
      "Salin jawaban, minta revisi, atau lanjutkan ke tugas berikutnya. Riwayat chat tersimpan di akun Anda.",
    exampleLabel: "Contoh hasil",
    example:
      "1. Fotosintesis mengubah energi cahaya menjadi energi kimia.\n2. Bahan utama: air, CO2, dan cahaya.\n3. Hasil: glukosa dan oksigen.",
  },
];

export function HowItWorks() {
  return (
    <section id="cara-kerja" className="border-b border-line bg-canvas py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-accent">Cara kerja</p>
          <h2 className="mt-3 text-[30px] font-semibold leading-[1.15] tracking-[-0.03em] text-ink sm:text-[38px]">
            Mulai dari pertanyaan, dapatkan hasil yang bisa dipakai.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted">
            Tidak perlu prompt rumit. Tulis kebutuhan Anda dengan bahasa sehari-hari.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="border-t border-line pt-5">
              <p className="text-sm font-medium text-accent">{step.number}</p>
              <h3 className="mt-3 text-lg font-semibold tracking-tight text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{step.description}</p>
              <div className="mt-5 rounded-lg border border-line bg-surface p-4">
                <p className="text-xs font-medium text-faint">{step.exampleLabel}</p>
                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink">{step.example}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
