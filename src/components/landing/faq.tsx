import Link from "next/link";
import { Plus } from "lucide-react";

const faqs = [
  {
    question: "Apa itu SakuMind AI?",
    answer:
      "SakuMind AI adalah asisten AI berbahasa Indonesia untuk membantu menulis, memahami materi, menerjemahkan, dan menyelesaikan tugas sehari-hari.",
  },
  {
    question: "Apakah SakuMind AI gratis?",
    answer:
      "Ada paket gratis dengan 2.000 kredit yang diperbarui setiap 24 jam. Paket berbayar sedang disiapkan.",
  },
  {
    question: "Apakah perlu kartu kredit untuk mulai?",
    answer:
      "Tidak. Anda bisa mendaftar dan memakai paket gratis tanpa kartu kredit.",
  },
  {
    question: "Bagaimana cara kerja kredit?",
    answer:
      "Setiap permintaan AI menggunakan kredit. Jumlahnya bergantung pada jenis tugas dan panjang respons.",
  },
  {
    question: "Apakah data saya dipakai untuk melatih model AI?",
    answer:
      "Pesan dan lampiran diproses untuk menjalankan fitur yang Anda minta. Untuk detail pengelolaan data, lihat halaman Kebijakan Privasi.",
  },
  {
    question: "Bisakah dipakai untuk tugas kuliah atau kerja?",
    answer:
      "Bisa, sebagai alat bantu. Tetap periksa kembali hasilnya sebelum dikumpulkan atau dikirim, terutama untuk fakta, angka, dan kutipan.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="border-b border-line bg-canvas py-20 sm:py-24">
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="text-sm font-medium text-accent">FAQ</p>
          <h2 className="mt-3 text-[30px] font-semibold leading-[1.15] tracking-[-0.03em] text-ink sm:text-[38px]">
            Pertanyaan yang sering diajukan.
          </h2>
          <p className="mt-4 max-w-sm text-base leading-7 text-muted">
            Butuh bantuan lain? Kunjungi Pusat Bantuan.
          </p>
          <Link href="/help" className="mt-5 inline-flex text-sm font-medium text-accent hover:text-accent-ink">
            Buka Pusat Bantuan
          </Link>
        </div>

        <div className="border-t border-line">
          {faqs.map((faq) => (
            <details key={faq.question} className="group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-muted transition-colors group-open:border-line-strong group-open:text-ink">
                  <Plus className="size-4 transition-transform duration-150 group-open:rotate-45" />
                </span>
              </summary>
              <p className="max-w-[62ch] pb-5 pr-10 text-sm leading-6 text-muted">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
