import {
  BarChart3,
  Brain,
  Code2,
  FileText,
  History,
  Image as ImageIcon,
  Languages,
  Layers,
  Lightbulb,
  Mail,
  MessageSquare,
  PenLine,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import { cn } from "@/lib/utils";

const miniTools = [
  { icon: PenLine, className: "text-violet-soft border-violet/20 bg-violet/10" },
  { icon: Code2, className: "text-blue-soft border-blue/20 bg-blue/10" },
  { icon: FileText, className: "text-cyan-300 border-cyan-400/20 bg-cyan-400/10" },
  { icon: Languages, className: "text-emerald-300 border-emerald-400/20 bg-emerald-400/10" },
  { icon: ImageIcon, className: "text-rose-300 border-rose-400/20 bg-rose-400/10" },
  { icon: BarChart3, className: "text-amber-300 border-amber-400/20 bg-amber-400/10" },
  { icon: Mail, className: "text-indigo-300 border-indigo-400/20 bg-indigo-400/10" },
  { icon: Lightbulb, className: "text-violet-soft border-violet/20 bg-violet/10" },
];

function FeatureCard({
  icon: Icon,
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  icon: React.ElementType;
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "spotlight-card group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-surface/70 p-5 transition-colors duration-300 hover:border-white/[0.13] sm:p-6",
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg border border-white/[0.09] bg-white/[0.04] text-violet-soft">
          <Icon className="size-4" />
        </span>
        <span className="text-[10px] font-medium tracking-[0.13em] text-faint uppercase">
          {eyebrow}
        </span>
      </div>
      <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.025em] text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-[13px] leading-relaxed text-muted">{description}</p>
      {children}
    </article>
  );
}

export function Features() {
  return (
    <section id="features" className="relative scroll-mt-24 py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Kenapa SakuMind AI"
          title={
            <>
              Lebih sedikit tab. Lebih banyak{" "}
              <span className="text-gradient">pekerjaan selesai.</span>
            </>
          }
          description="Ruang kerja yang mengikuti cara ide bergerak: pertanyaan cepat, alat yang fokus, dan ingatan yang tetap bersama Anda."
        />

        <div className="mt-12 grid auto-rows-auto gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <FeatureCard
            className="lg:col-span-2"
            icon={Layers}
            eyebrow="Satu ruang kerja"
            title="Satu tempat tenang untuk semua karya Anda."
            description="Chat, alat, dan riwayat berdampingan. Mulai ide di chat, selesaikan dengan alat, lalu temukan lagi saat dibutuhkan."
          >
            <div className="relative mt-6 flex-1 overflow-hidden rounded-xl border border-white/[0.07] bg-black/25">
              <div className="flex items-center gap-1.5 border-b border-white/[0.06] px-3 py-2.5">
                <span className="size-1.5 rounded-full bg-white/20" />
                <span className="size-1.5 rounded-full bg-white/15" />
                <span className="size-1.5 rounded-full bg-white/10" />
                <span className="ml-2 text-[9.5px] text-faint">sakuimind.ai / ruang-kerja</span>
              </div>
              <div className="grid gap-2 p-3 sm:grid-cols-3">
                <div className="rounded-lg border border-white/[0.07] bg-white/[0.025] p-2.5">
                  <div className="flex items-center gap-1.5 text-[9.5px] font-medium text-ink">
                    <MessageSquare className="size-3 text-violet-soft" />
                    Chat
                  </div>
                  <div className="mt-2.5 space-y-1.5">
                    <div className="ml-auto h-1.5 w-3/4 rounded-full bg-violet/25" />
                    <div className="h-1.5 w-full rounded-full bg-white/[0.08]" />
                    <div className="h-1.5 w-5/6 rounded-full bg-white/[0.06]" />
                  </div>
                </div>
                <div className="rounded-lg border border-white/[0.07] bg-white/[0.025] p-2.5">
                  <div className="flex items-center gap-1.5 text-[9.5px] font-medium text-ink">
                    <Sparkles className="size-3 text-blue-soft" />
                    Alat AI
                  </div>
                  <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                    {miniTools.map((tool, index) => (
                      <span
                        key={index}
                        className={cn(
                          "flex aspect-square items-center justify-center rounded-md border",
                          tool.className,
                        )}
                      >
                        <tool.icon className="size-3" />
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-lg border border-white/[0.07] bg-white/[0.025] p-2.5">
                  <div className="flex items-center gap-1.5 text-[9.5px] font-medium text-ink">
                    <History className="size-3 text-cyan-300" />
                    Riwayat
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {["Email promosi", "Ringkasan Q3", "Orientasi"].map((item) => (
                      <div key={item} className="flex items-center gap-1.5">
                        <span className="size-1 rounded-full bg-white/20" />
                        <span className="text-[8.5px] text-faint">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-surface to-transparent" />
            </div>
          </FeatureCard>

          <FeatureCard
            icon={Sparkles}
            eyebrow="8 alat AI"
            title="Alat yang tepat, sudah menunggu."
            description="Alat siap pakai untuk menulis, belajar, menerjemahkan, merangkum, dan tugas kecil lainnya."
          >
            <div className="mt-5 grid grid-cols-4 gap-2">
              {miniTools.map((tool, index) => (
                <span
                  key={index}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-lg border transition-transform duration-300 group-hover:scale-[1.04]",
                    tool.className,
                  )}
                  style={{ transitionDelay: `${index * 20}ms` }}
                >
                  <tool.icon className="size-4" />
                </span>
              ))}
            </div>
          </FeatureCard>

          <FeatureCard
            icon={Brain}
            eyebrow="Ingat konteks"
            title="Mengingat hal yang penting."
            description="Gaya bahasa, proyek, dan preferensi Anda. SakuMind membawa konteks ke depan agar Anda tidak mengulang."
          >
            <div className="mt-5 space-y-2">
              <div className="rounded-lg border border-white/[0.07] bg-white/[0.025] p-2.5">
                <p className="text-[9.5px] text-muted">
                  &ldquo;Jaga nada ramah, ringkas, dan tidak berlebihan.&rdquo;
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["Nada: hangat", "Merek: SakuMind AI", "Bahasa: Indonesia"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-violet/15 bg-violet/[0.07] px-2 py-0.5 text-[8.5px] text-violet-soft"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </FeatureCard>

          <FeatureCard
            icon={ShieldCheck}
            eyebrow="Utamakan privasi"
            title="Karya Anda tetap milik Anda."
            description="Pribadi secara default, terenkripsi saat dikirim dan disimpan. Percakapan Anda tidak dipakai untuk melatih model publik."
          >
            <div className="mt-5 flex items-center gap-2 text-[10px] text-muted">
              <span className="flex size-6 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                <ShieldCheck className="size-3" />
              </span>
              Ruang kerja pribadi · Data terenkripsi
            </div>
          </FeatureCard>

          <FeatureCard
            icon={Zap}
            eyebrow="Dibuat untuk bergerak"
            title="Cepat di bagian yang penting."
            description="Pengaturan cerdas, navigasi instan, dan alat fokus yang membawa Anda dari halaman kosong menuju selesai."
          >
            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-4">
              {[
                { value: "8", label: "alat siap pakai" },
                { value: "2.000", label: "kredit gratis" },
                { value: "0", label: "langkah setup" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-mono text-[15px] font-medium tracking-tight text-ink">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-[9px] text-faint">{stat.label}</p>
                </div>
              ))}
            </div>
          </FeatureCard>
        </div>
      </div>
    </section>
  );
}
