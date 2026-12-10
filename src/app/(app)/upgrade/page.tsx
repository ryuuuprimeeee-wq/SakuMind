import type { Metadata } from "next";
import Link from "next/link";
import { Check, Crown, MessageSquare, Shield, Sparkles, Zap } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tingkatkan Paket",
  description: "Bandingkan paket SakuMind AI dan lihat opsi upgrade Pro.",
};

const plans = [
  {
    name: "Gratis",
    price: "Rp0",
    period: "/selamanya",
    description: "Untuk mulai memakai SakuMind AI dengan kuota harian.",
    credits: "2.000 kredit / 24 jam",
    features: [
      "AI Chat & semua AI Tools",
      "Upload gambar & dokumen",
      "Riwayat penggunaan kredit",
      "Reset otomatis setiap 24 jam",
    ],
    cta: "Paket aktif",
    href: "/settings",
    featured: false,
  },
  {
    name: "Pro",
    price: "Segera",
    period: "",
    description: "Untuk penggunaan lebih intensif. Pembayaran belum diaktifkan.",
    credits: "Kuota Pro (akan ditentukan saat integrasi payment)",
    features: [
      "Semua fitur Gratis",
      "Kuota kredit lebih besar",
      "Prioritas akses model (sesuai provider)",
      "Dukungan prioritas",
    ],
    cta: "Hubungi / tunggu integrasi",
    href: "mailto:hello@sakumind.ai?subject=Upgrade%20SakuMind%20Pro",
    featured: true,
  },
];

export default function UpgradePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Paket"
        title="Tingkatkan ke Pro"
        description="Pilih paket yang sesuai. Saat ini pembayaran belum diaktifkan, jadi tidak ada transaksi palsu dan status Pro tidak akan aktif tanpa verifikasi backend."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            className={cn(
              "relative overflow-hidden p-6",
              plan.featured && "border-violet/25 bg-linear-to-br from-violet/[0.12] via-surface to-blue/[0.05]",
            )}
          >
            {plan.featured ? (
              <div className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-violet/20 blur-3xl" />
            ) : null}
            <div className="relative">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className={cn("flex size-9 items-center justify-center rounded-xl border", plan.featured ? "border-violet/25 bg-violet/10 text-violet-soft" : "border-white/[0.08] bg-white/[0.03] text-muted")}>
                    {plan.featured ? <Crown className="size-4" /> : <Sparkles className="size-4" />}
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold text-ink">{plan.name}</p>
                    <p className="text-[10px] text-faint">{plan.credits}</p>
                  </div>
                </div>
                {plan.featured ? <Badge variant="default">Coming soon</Badge> : <Badge variant="neutral">Aktif</Badge>}
              </div>

              <p className="mt-5 text-[28px] font-semibold tracking-tight text-ink">
                {plan.price}
                <span className="ml-1 text-[13px] font-normal text-muted">{plan.period}</span>
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-muted">{plan.description}</p>

              <ul className="mt-5 space-y-2.5">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-[12px] text-muted">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-violet-soft" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <Link
                  href={plan.href}
                  className={cn(buttonVariants({ variant: plan.featured ? "primary" : "secondary", size: "md" }), "w-full")}
                >
                  {plan.cta}
                </Link>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-4 p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-faint">
            <Shield className="size-4" />
          </span>
          <div>
            <p className="text-[13px] font-medium text-ink">Status integrasi pembayaran</p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
              Payment gateway belum diintegrasikan di project ini, jadi checkout/pembayaran otomatis belum aktif. Untuk mengaktifkan Pro secara aman, dibutuhkan: provider pembayaran (mis. Midtrans/Xendit/Stripe), endpoint checkout server-side, webhook verifikasi signature, dan update status subscription di Supabase setelah pembayaran terverifikasi.
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-[10px] text-faint">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] px-2 py-1"><Zap className="size-3" />Checkout: belum ada</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] px-2 py-1"><Shield className="size-3" />Webhook verifikasi: belum ada</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] px-2 py-1"><MessageSquare className="size-3" />Aktivasi Pro manual/otomatis: belum ada</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
