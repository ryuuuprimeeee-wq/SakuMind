"use client";

import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import { useCredits } from "@/components/credits/credit-provider";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

function formatCredits(value: number) {
  return new Intl.NumberFormat("id-ID").format(Math.max(0, value));
}

export function CreditCard({ compact = false, showManage = false }: { compact?: boolean; showManage?: boolean }) {
  const { credits, loading, error } = useCredits();
  const balance = credits?.balance ?? 0;
  const allowance = credits?.monthlyAllowance ?? 2000;
  const used = Math.max(0, allowance - balance);
  const usedPercent = allowance > 0 ? Math.min(100, Math.max(0, (used / allowance) * 100)) : 0;
  const planLabel = credits?.planLabel ?? "Paket Gratis";

  return (
    <div className={cn("relative overflow-hidden rounded-xl border border-white/[0.08] bg-linear-to-br from-violet/[0.12] via-surface to-blue/[0.06]", compact ? "p-3.5" : "p-5")}>
      <div className="pointer-events-none absolute -top-8 -right-6 size-20 rounded-full bg-violet/20 blur-2xl" />
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
          <Sparkles className="size-3.5 text-violet-soft" />
          {planLabel}
        </span>
        <span className="font-mono text-[11px] text-ink tabular-nums">
          {loading ? "..." : formatCredits(allowance)}
        </span>
      </div>

      <p className={cn("mt-2 font-semibold tracking-tight text-ink tabular-nums", compact ? "text-[13px]" : "text-[22px]")}>
        {loading ? "Memuat..." : error ? `— / ${formatCredits(allowance)}` : `${formatCredits(used)} / ${formatCredits(allowance)}`}
      </p>
      <p className="mt-0.5 text-[10.5px] text-faint">
        {error ? "Kredit belum bisa dimuat" : "Kredit terpakai periode ini"}
      </p>

      <Progress value={usedPercent} className={cn("mt-2.5", compact ? "h-1" : "h-1.5")} aria-label="Kredit terpakai periode ini" />

      <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-faint">
        <span>{error ? "Periksa konfigurasi Supabase" : `Sisa ${formatCredits(balance)} kredit`}</span>
        <span>Reset otomatis 24 jam</span>
      </div>
      {credits?.periodEnd ? (
        <p className="mt-1 text-[9.5px] text-faint">Reset berikutnya: {new Date(credits.periodEnd).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</p>
      ) : null}

      <div className={cn("mt-3 flex items-center gap-3", compact ? "justify-between" : "justify-start") }>
        <Link href="/credits" className="inline-flex items-center gap-1 text-[11px] font-medium text-muted transition-colors hover:text-ink">
          Riwayat
        </Link>
        <Link href="/upgrade" className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-soft transition-colors hover:text-white">
          Tingkatkan paket
          <ChevronRight className="size-3" />
        </Link>
        {showManage ? (
          <Link href="/settings" className="inline-flex items-center gap-1 text-[11px] font-medium text-muted transition-colors hover:text-ink">
            Kelola
          </Link>
        ) : null}
      </div>
    </div>
  );
}
