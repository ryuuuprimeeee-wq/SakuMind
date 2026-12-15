import Link from "next/link";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const plans = [
  {
    name: "Gratis",
    price: "Rp0",
    period: "selamanya",
    description: "Untuk mencoba SakuMind AI dan kebutuhan harian ringan.",
    cta: "Mulai gratis",
    href: "/register",
    featured: false,
    status: null as string | null,
    features: [
      "2.000 kredit setiap 24 jam",
      "AI Chat",
      "Akses alat AI",
      "Riwayat percakapan",
    ],
  },
  {
    name: "Pro",
    price: "Rp79.000",
    period: "per bulan",
    description: "Untuk penggunaan rutin yang lebih sering.",
    cta: "Lihat paket",
    href: "/upgrade",
    featured: true,
    status: "Segera hadir",
    features: [
      "Kuota kredit lebih besar",
      "Semua alat AI",
      "Prioritas pemrosesan",
      "Riwayat lebih panjang",
      "Dukungan email",
    ],
  },
  {
    name: "Tim",
    price: "Rp199.000",
    period: "per bulan",
    description: "Untuk tim kecil yang ingin ruang kerja bersama.",
    cta: "Lihat paket",
    href: "/upgrade",
    featured: false,
    status: "Segera hadir",
    features: [
      "Semua fitur Pro",
      "Beberapa anggota",
      "Pengaturan tim",
      "Dukungan prioritas",
    ],
  },
];

export function Pricing() {
  return (
    <section id="harga" className="border-b border-line bg-surface py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-accent">Harga</p>
          <h2 className="mt-3 text-[30px] font-semibold leading-[1.15] tracking-[-0.03em] text-ink sm:text-[38px]">
            Mulai gratis. Paket berbayar menyusul.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted">
            Anda bisa memakai paket gratis sekarang. Paket berbayar sedang disiapkan dan belum bisa dibeli di aplikasi.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "rounded-lg border bg-canvas p-6",
                plan.featured ? "border-accent" : "border-line",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-ink">{plan.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{plan.description}</p>
                </div>
                {plan.status ? (
                  <span className="shrink-0 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[11px] font-medium text-muted">
                    {plan.status}
                  </span>
                ) : null}
              </div>

              <div className="mt-6 flex items-end gap-2">
                <span className="text-4xl font-semibold tracking-[-0.03em] text-ink">{plan.price}</span>
                <span className="pb-1 text-sm text-muted">{plan.period}</span>
              </div>

              <Link
                href={plan.href}
                className={cn(
                  buttonVariants({ variant: plan.featured ? "primary" : "secondary", size: "md" }),
                  "mt-6 w-full",
                )}
              >
                {plan.cta}
              </Link>

              <ul className="mt-6 space-y-3 border-t border-line pt-5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-muted">
                    <Check className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.8} />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-faint">Harga ditampilkan dalam Rupiah dan dapat berubah saat paket berbayar diluncurkan.</p>
      </div>
    </section>
  );
}
