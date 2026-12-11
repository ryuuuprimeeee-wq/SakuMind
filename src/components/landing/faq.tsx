import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";

const faqs = [
  {
    question: "Apa itu SakuMind AI?",
    answer:
      "SakuMind AI adalah ruang kerja AI yang fokus: menggabungkan asisten percakapan, delapan alat siap pakai, dan riwayat yang mudah dicari. Dibuat untuk pekerjaan sehari-hari — menulis, belajar, merencanakan, membuat kode, dan tugas-tugas kecil di antaranya.",
  },
  {
    question: "Apakah saya perlu kartu kredit untuk mulai?",
    answer:
      "Tidak. Paket Gratis berlaku selamanya dan menyertakan 2.000 kredit yang direset otomatis setiap 24 jam. Anda bisa mencoba chat, alat AI, dan riwayat sebelum memutuskan apakah paket berbayar layak untuk Anda.",
  },
  {
    question: "Bagaimana cara kerja kredit?",
    answer:
      "Setiap permintaan AI memakai sejumlah kecil kredit, tergantung model dan panjang jawaban. Sebagian besar tugas harian hanya memakai beberapa kredit, dan saldo gratis Anda diperbarui otomatis setiap 24 jam.",
  },
  {
    question: "Apakah data saya dipakai untuk melatih model AI?",
    answer:
      "Tidak. Percakapan dan konten yang Anda unggah bersifat pribadi dan tidak pernah dipakai untuk melatih model publik. Penghapusan riwayat akan tersedia saat penyimpanan basis data terhubung.",
  },
  {
    question: "Bisakah SakuMind AI dipakai bersama tim?",
    answer:
      "Paket Studio dirancang untuk hingga lima anggota, ruang kerja bersama, dan template bersama. Fitur ini menyusul setelah integrasi basis data dan billing.",
  },
  {
    question: "Apa yang terjadi jika saya berhenti berlangganan?",
    answer:
      "Anda tetap bisa mengakses layanan sampai akhir periode penagihan, lalu kembali ke paket Gratis. Riwayat Anda tetap utuh, jadi Anda bisa melanjutkan kapan pun kembali.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="relative scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto grid w-full max-w-[1180px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[10.5px] font-medium tracking-[0.14em] text-muted uppercase">
            <span className="size-1 rounded-full bg-violet-soft shadow-[0_0_8px_rgba(179,157,255,0.9)]" />
            FAQ
          </p>
          <h2 className="text-[28px] leading-[1.12] font-semibold tracking-[-0.035em] text-ink sm:text-[38px]">
            Pertanyaan, <span className="text-gradient">dijawab.</span>
          </h2>
          <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-muted">
            Semua yang perlu Anda ketahui sebelum mulai. Masih penasaran? Buka
            Pusat Bantuan atau tanyakan langsung di AI Chat.
          </p>
          <Link
            href="/help"
            className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium text-violet-soft transition-colors hover:text-white"
          >
            Buka Pusat Bantuan
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        <div className="border-t border-white/[0.07]">
          {faqs.map((faq) => (
            <details key={faq.question} className="group border-b border-white/[0.07]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[14px] font-medium text-ink transition-colors hover:text-white [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white/[0.09] bg-white/[0.03] text-muted transition-colors group-hover:border-white/20 group-open:border-violet/30 group-open:bg-violet/10 group-open:text-violet-soft">
                  <Plus className="size-3.5 transition-transform duration-300 group-open:rotate-45" />
                </span>
              </summary>
              <p className="max-w-xl pr-12 pb-5 text-[13px] leading-relaxed text-muted">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
