import { Check, History, MessageSquare, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";

export function Workflow() {
  return (
    <section id="workflow" className="relative scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Cara kerja"
          title={
            <>
              Dari halaman kosong menjadi selesai,{" "}
              <span className="text-gradient">tanpa hambatan.</span>
            </>
          }
          description="Tidak perlu belajar menulis prompt yang rumit. Mulai sederhana, tetap fokus, dan simpan semua hasilnya."
        />

        <div className="relative mt-12">
          <div
            aria-hidden="true"
            className="absolute top-12 right-[12%] left-[12%] hidden h-px bg-linear-to-r from-transparent via-violet/25 to-transparent lg:block"
          />
          <div className="grid gap-3 lg:grid-cols-3">
            <div className="relative rounded-2xl border border-white/[0.07] bg-surface/70 p-6">
              <div className="flex items-center justify-between">
                <span className="flex size-9 items-center justify-center rounded-xl border border-violet/20 bg-violet/10 text-violet-soft">
                  <MessageSquare className="size-4" />
                </span>
                <span className="font-mono text-[11px] tracking-widest text-faint/70">01</span>
              </div>
              <h3 className="mt-5 text-[16px] font-semibold tracking-tight text-ink">
                Mulai dari satu pikiran
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Sebuah pertanyaan, draf kasar, atau ide yang belum matang. Tulis
                seperti Anda sedang berbicara — SakuMind menyesuaikan diri.
              </p>
              <div className="mt-5 rounded-xl border border-white/[0.07] bg-black/25 p-3">
                <p className="text-[10.5px] text-muted">
                  Bantu saya mengubah ide ini menjadi rencana peluncuran…
                </p>
                <div className="mt-2 h-1 w-1/2 animate-pulse rounded-full bg-violet/40" />
              </div>
            </div>

            <div className="relative rounded-2xl border border-white/[0.07] bg-surface/70 p-6">
              <div className="flex items-center justify-between">
                <span className="flex size-9 items-center justify-center rounded-xl border border-blue/20 bg-blue/10 text-blue-soft">
                  <Sparkles className="size-4" />
                </span>
                <span className="font-mono text-[11px] tracking-widest text-faint/70">02</span>
              </div>
              <h3 className="mt-5 text-[16px] font-semibold tracking-tight text-ink">
                Rapikan dengan alat yang tepat
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Beralih ke alur kerja yang fokus saat butuh struktur — menulis,
                merangkum, menerjemahkan, menganalisis, atau membuat kode.
              </p>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {["AI Writer", "AI Document", "Code Assistant", "AI Translator"].map((tool) => (
                  <span
                    key={tool}
                    className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[9.5px] text-muted"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative rounded-2xl border border-white/[0.07] bg-surface/70 p-6">
              <div className="flex items-center justify-between">
                <span className="flex size-9 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                  <History className="size-4" />
                </span>
                <span className="font-mono text-[11px] tracking-widest text-faint/70">03</span>
              </div>
              <h3 className="mt-5 text-[16px] font-semibold tracking-tight text-ink">
                Simpan hasil terbaik
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                Setiap percakapan dan hasil tersimpan di Riwayat. Buka kembali,
                duplikasi, atau lanjutkan kapan saja.
              </p>
              <div className="mt-5 space-y-1.5">
                {["Rencana peluncuran · tersimpan", "Draf positioning · tersimpan"].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5"
                  >
                    <Check className="size-3 text-emerald-300" />
                    <span className="text-[9.5px] text-muted">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
