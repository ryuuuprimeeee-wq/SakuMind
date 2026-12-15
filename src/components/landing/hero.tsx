import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Hero() {
  return (
    <section className="border-b border-line bg-canvas">
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-24">
        <div>
          <p className="text-sm font-medium text-accent">Untuk belajar, menulis, dan menyelesaikan tugas</p>
          <h1 className="mt-4 max-w-[720px] text-[36px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[48px] lg:text-[56px]">
            Bantu menulis, memahami materi, dan menyelesaikan tugas.
          </h1>
          <p className="mt-6 max-w-[620px] text-base leading-7 text-muted sm:text-[17px]">
            SakuMind AI adalah asisten berbahasa Indonesia untuk pelajar, mahasiswa, dan pekerja. Gunakan untuk merangkum materi, menulis draf, menerjemahkan, atau memeriksa kode.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/register" className={cn(buttonVariants({ variant: "primary", size: "lg" }))}>
              Mulai gratis
              <ArrowRight className="size-4" />
            </Link>
            <Link href="#alat" className={cn(buttonVariants({ variant: "secondary", size: "lg" }))}>
              Lihat alat AI
            </Link>
          </div>

          <p className="mt-5 text-sm text-muted">
            2.000 kredit gratis setiap hari <span className="text-faint">·</span> Tanpa kartu kredit
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface shadow-sm">
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-[#e6e4df]" />
              <span className="size-2.5 rounded-full bg-[#e6e4df]" />
              <span className="size-2.5 rounded-full bg-[#e6e4df]" />
            </div>
            <div className="ml-2 rounded-md bg-surface-2 px-3 py-1 text-xs text-faint">sakumind.ai/chat</div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="space-y-4">
              <div className="flex justify-end">
                <div className="max-w-[85%] rounded-lg rounded-tr-sm bg-surface-2 px-4 py-3 text-sm leading-6 text-ink">
                  Tolong ringkas materi ini jadi poin-poin yang mudah dipelajari.
                </div>
              </div>

              <div className="max-w-[92%] rounded-lg rounded-tl-sm border border-line bg-canvas px-4 py-3">
                <p className="text-xs font-medium text-accent">SakuMind AI</p>
                <div className="mt-2 space-y-2 text-sm leading-6 text-muted">
                  <p>Tentu. Berikut ringkasan poin utamanya:</p>
                  <ul className="list-disc space-y-1 pl-5">
                    <li>Ide utama: fotosintesis mengubah energi cahaya menjadi energi kimia.</li>
                    <li>Bahan yang dibutuhkan: air, karbon dioksida, dan cahaya.</li>
                    <li>Hasil utama: glukosa sebagai sumber energi dan oksigen.</li>
                  </ul>
                  <p>Kalau mau, saya bisa ubah ini jadi kartu belajar.</p>
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-line bg-surface px-3 py-3">
              <p className="text-sm text-faint">Tulis pesan atau lampirkan dokumen...</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-faint">PDF, DOCX, XLSX, PPTX, gambar</span>
                <span className="inline-flex h-8 items-center rounded-md bg-accent px-3 text-xs font-medium text-white">Kirim</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
