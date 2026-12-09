import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Gratis",
    description: "Untuk mencoba ide dan membangun kebiasaan memakai AI setiap hari.",
    price: "0",
    period: "selamanya",
    cta: "Mulai gratis",
    featured: false,
    features: [
      "2.000 kredit setiap bulan",
      "AI Chat dengan model inti",
      "Akses 8 alat AI",
      "Riwayat percakapan 30 hari",
      "Dukungan komunitas",
    ],
  },
  {
    name: "Pro",
    description: "Untuk pengguna yang menjadikan AI bagian dari pekerjaan sehari-hari.",
    price: "19",
    period: "per bulan",
    cta: "Coba gratis 14 hari",
    featured: true,
    features: [
      "20.000 kredit setiap bulan",
      "Semua 8 alat AI",
      "Model prioritas dan respons lebih cepat",
      "Riwayat dan ekspor tanpa batas",
      "Nada dan instruksi khusus",
      "Dukungan email dalam 24 jam",
    ],
  },
  {
    name: "Studio",
    description: "Untuk tim kecil yang ingin satu ruang kerja bersama.",
    price: "49",
    period: "per bulan",
    cta: "Mulai dengan Studio",
    featured: false,
    features: [
      "60.000 kredit setiap bulan",
      "Semua fitur di Pro",
      "Hingga 5 anggota ruang kerja",
      "Riwayat dan template bersama",
      "Kontrol penggunaan dan biaya",
      "Dukungan prioritas",
    ],
  },
];

export function Pricing() {
  return (
    <section
      id="pricing"
      className="relative scroll-mt-24 border-t border-white/[0.05] bg-white/[0.012] py-20 sm:py-28"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
        <SectionHeading
          eyebrow="Harga"
          title={
            <>
              Paket sederhana. <span className="text-gradient">Tanpa kejutan.</span>
            </>
          }
          description="Mulai gratis dan tingkatkan saat SakuMind AI sudah membantu pekerjaan Anda. Bisa berhenti kapan saja, riwayat tetap aman."
        />

        <div className="mt-12 grid items-start gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "relative flex h-full flex-col overflow-hidden rounded-2xl p-6 transition-colors sm:p-7",
                plan.featured
                  ? "gradient-border shadow-[0_30px_80px_-40px_rgba(139,92,246,0.55)]"
                  : "border border-white/[0.07] bg-surface/60 hover:border-white/[0.13]",
              )}
            >
              {plan.featured ? (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-20 left-1/2 h-40 w-64 -translate-x-1/2 rounded-full bg-violet/25 blur-[70px]"
                  />
                  <Badge className="absolute top-5 right-5" variant="default">
                    <Sparkles className="size-2.5" />
                    Paling populer
                  </Badge>
                </>
              ) : null}

              <div className="relative">
                <h3 className="text-[15px] font-semibold text-ink">{plan.name}</h3>
                <p className="mt-2 max-w-[240px] text-[12.5px] leading-relaxed text-muted">
                  {plan.description}
                </p>

                <div className="mt-6 flex items-end gap-1.5">
                  <span className="mb-1 text-lg text-muted">$</span>
                  <span className="text-[44px] leading-none font-semibold tracking-[-0.05em] text-ink">
                    {plan.price}
                  </span>
                  <span className="mb-1.5 text-[11px] text-faint">{plan.period}</span>
                </div>

                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ variant: plan.featured ? "primary" : "secondary", size: "md" }),
                    "mt-6 w-full",
                  )}
                >
                  {plan.cta}
                  <ArrowRight className="size-3.5" />
                </Link>

                <ul className="mt-7 space-y-3 border-t border-white/[0.06] pt-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[12.5px] text-muted">
                      <span
                        className={cn(
                          "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                          plan.featured
                            ? "border-violet/30 bg-violet/15 text-violet-soft"
                            : "border-white/10 bg-white/[0.04] text-muted",
                        )}
                      >
                        <Check className="size-2.5" />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-[11px] text-faint">
          Harga dalam Dolar AS. Ditagih bulanan. Pajak dapat berlaku. Pembelian
          paket berbayar belum tersedia pada tahap ini.
        </p>
      </div>
    </section>
  );
}
