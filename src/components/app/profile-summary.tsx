"use client";

import Link from "next/link";
import { ArrowUpRight, BadgeCheck, CreditCard, Mail, ShieldCheck, User } from "lucide-react";
import { useAuthUser } from "@/components/auth/auth-user-provider";
import { useCredits } from "@/components/credits/credit-provider";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

function formatCredits(value: number) {
  return new Intl.NumberFormat("id-ID").format(Math.max(0, value));
}

export function ProfileSummary() {
  const { user } = useAuthUser();
  const { credits, loading, error } = useCredits();
  const balance = credits?.balance ?? 0;
  const allowance = credits?.monthlyAllowance ?? 2000;
  const used = Math.max(0, allowance - balance);
  const usedPercent = allowance > 0 ? Math.min(100, Math.max(0, (used / allowance) * 100)) : 0;
  const planLabel = credits?.planLabel ?? "Paket Gratis";

  return (
    <div className="grid gap-3 lg:grid-cols-3">
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-surface/60 p-5 sm:p-6 lg:col-span-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-violet/15 blur-[70px]"
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-full border border-white/15 bg-linear-to-br from-violet/80 to-blue/60 text-xl font-semibold text-white shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
            {(user.name || "SakuMind")
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase())
              .join("") || "SM"}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-[18px] font-semibold tracking-tight text-ink">
                {user.name || "Memuat akunâ€¦"}
              </h2>
              {user.authenticated ? (
                <Badge variant="neutral" dot>
                  Akun aktif
                </Badge>
              ) : null}
            </div>
            <p className="mt-1 truncate text-[12px] text-muted">{user.email || "â€”"}</p>
            <p className="mt-2 text-[11px] text-faint">{user.workspace}</p>
          </div>
        </div>

        <div className="relative mt-6 grid gap-3 border-t border-white/[0.06] pt-5 sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-faint">
              <Mail className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] text-faint">Email terdaftar</p>
              <p className="mt-0.5 truncate text-[11.5px] font-medium text-ink">
                {user.email || "â€”"}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-faint">
              <ShieldCheck className="size-3.5" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] text-faint">Metode masuk</p>
              <p className="mt-0.5 text-[11.5px] font-medium text-ink">Email dan kata sandi</p>
            </div>
          </div>
        </div>

        <div className="relative mt-5 flex flex-wrap gap-2">
          <Link
            href="/settings"
            className={cn(buttonVariants({ variant: "primary", size: "sm" }), "group")}
          >
            Ubah profil
            <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link href="/about" className={buttonVariants({ variant: "secondary", size: "sm" })}>
            Tentang SakuMind AI
          </Link>
        </div>

        <p className="relative mt-4 flex items-center gap-1.5 text-[9.5px] text-faint">
          <BadgeCheck className="size-3 text-emerald-300" />
          Data di halaman ini dibaca langsung dari sesi Supabase Anda.
        </p>
      </div>

      <div className="grid gap-3">
        <div className="rounded-2xl border border-white/[0.07] bg-surface/60 p-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-muted">Paket Anda</p>
            <Badge variant="neutral">{planLabel.replace("Paket ", "") || "Gratis"}</Badge>
          </div>
          <p className="mt-3 text-[24px] leading-none font-semibold tracking-[-0.04em] text-ink tabular-nums">
            {loading ? "..." : error ? "â€”" : `${formatCredits(used)} / ${formatCredits(allowance)}`}
          </p>
          <p className="mt-1 text-[10.5px] text-faint">
            {error ? "Gagal memuat kredit" : "Kredit terpakai periode ini"}
          </p>
          <Progress value={usedPercent} className="mt-3 h-1.5" aria-label="Kredit terpakai" />
          <div className="mt-2 flex items-center justify-between text-[9.5px] text-faint">
            <span>{error ? "Periksa konfigurasi Supabase" : `Sisa ${formatCredits(balance)} kredit`}</span>
            <span>{planLabel}</span>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Link
              href="/credits"
              className="inline-flex items-center gap-1 text-[10.5px] font-medium text-violet-soft transition-colors hover:text-white"
            >
              <CreditCard className="size-3" />
              Riwayat kredit
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-surface/60 p-5">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
            <User className="size-3.5 text-violet-soft" />
            Tips akun
          </p>
          <p className="mt-2 text-[10.5px] leading-relaxed text-faint">
            Gunakan nama asli agar mudah dikenali. Email dipakai untuk masuk dan
            tidak ditampilkan ke pengguna lain.
          </p>
        </div>
      </div>
    </div>
  );
}


