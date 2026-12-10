"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronRight, ChevronsUpDown, HelpCircle, Menu, Plus, Sparkles, X } from "lucide-react";
import { useAuthUser } from "@/components/auth/auth-user-provider";
import { useCredits } from "@/components/credits/credit-provider";
import { AccountMenu } from "@/components/layout/account-menu";
import { GlobalSearch } from "@/components/layout/global-search";
import { NotificationsMenu } from "@/components/layout/notifications-menu";
import { Logo } from "@/components/brand/logo";
import { Avatar } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { appNav } from "@/lib/data/navigation";
import { cn } from "@/lib/utils";

function formatCredits(value: number) {
  return new Intl.NumberFormat("id-ID").format(Math.max(0, value));
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user } = useAuthUser();
  const { credits, loading, error } = useCredits();
  const balance = credits?.balance ?? 0;
  const allowance = credits?.monthlyAllowance ?? 2000;
  const used = Math.max(0, allowance - balance);
  const usedPercent = allowance > 0 ? Math.min(100, Math.max(0, (used / allowance) * 100)) : 0;
  const planLabel = credits?.planLabel ?? "Paket Gratis";

  return (
    <div className="flex h-full flex-col border-r border-white/[0.06] bg-[#08080d]">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Logo href="/dashboard" />
        {onNavigate ? (
          <button
            type="button"
            onClick={onNavigate}
            className="flex size-8 items-center justify-center rounded-lg text-muted hover:bg-white/[0.06] hover:text-ink lg:hidden"
            aria-label="Tutup navigasi"
          >
            <X className="size-4.5" />
          </button>
        ) : null}
      </div>

      <div className="px-3">
        <Link
          href="/settings"
          onClick={onNavigate}
          className="flex w-full items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.03] p-2.5 text-left transition-colors hover:border-white/[0.12] hover:bg-white/[0.05]"
        >
          <Avatar name={user.name} size="sm" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium text-ink">
              {user.workspace}
            </span>
            <span className="mt-0.5 block text-[11px] text-faint">Paket Gratis</span>
          </span>
          <ChevronsUpDown className="size-3.5 shrink-0 text-faint" />
        </Link>
      </div>

      <div className="mt-3 px-3">
        <Link
          href="/chat"
          onClick={onNavigate}
          className="flex h-10 w-full items-center gap-2.5 rounded-xl bg-linear-to-b from-violet-500 to-violet-700 px-3.5 text-[13px] font-medium text-white shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_8px_24px_-12px_rgba(139,92,246,0.8)] transition-all hover:from-violet-400 hover:to-violet-600 active:scale-[0.985]"
        >
          <Plus className="size-4" />
          Chat baru
          <span className="ml-auto rounded-md border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/80">
            N
          </span>
        </Link>
      </div>

      <nav className="mt-6 flex-1 space-y-0.5 overflow-y-auto px-3 pb-2" aria-label="Ruang kerja">
        <p className="px-3 pb-2 text-[10px] font-medium tracking-[0.14em] text-faint uppercase">
          Ruang kerja
        </p>
        {appNav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors",
                active
                  ? "bg-white/[0.06] text-ink"
                  : "text-muted hover:bg-white/[0.04] hover:text-ink",
              )}
            >
              {active ? (
                <span className="absolute top-1/2 left-0 h-5 w-[2px] -translate-y-1/2 rounded-full bg-linear-to-b from-violet to-blue shadow-[0_0_10px_rgba(139,92,246,0.8)]" />
              ) : null}
              <item.icon
                className={cn(
                  "size-[18px] shrink-0 transition-colors",
                  active ? "text-violet-soft" : "text-faint group-hover:text-muted",
                )}
              />
              <span>{item.label}</span>
              {item.href === "/chat" ? (
                <span className="ml-auto rounded-full border border-violet/25 bg-violet/10 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-violet-soft">
                  BARU
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 p-3">
        <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-linear-to-br from-violet/[0.12] via-surface to-blue/[0.06] p-3.5">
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
          <p className="mt-2 text-[13px] font-semibold tracking-tight text-ink tabular-nums">
            {loading ? "Memuat..." : error ? `â€” / ${formatCredits(allowance)}` : `${formatCredits(used)} / ${formatCredits(allowance)}`}
          </p>
          <p className="mt-0.5 text-[10.5px] text-faint">
            {error ? "Kredit belum bisa dimuat" : "Kredit terpakai periode ini"}
          </p>
          {credits?.periodEnd ? (
            <p className="mt-1 text-[9.5px] text-faint">Reset: {new Date(credits.periodEnd).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</p>
          ) : null}
          <Progress value={usedPercent} className="mt-2.5 h-1" aria-label="Kredit terpakai periode ini" />
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <Link
              href="/credits"
              onClick={onNavigate}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-muted transition-colors hover:text-ink"
            >
              Riwayat
            </Link>
            <Link
              href="/upgrade"
              onClick={onNavigate}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-soft transition-colors hover:text-white"
            >
              Tingkatkan paket
              <ChevronRight className="size-3" />
            </Link>
          </div>
        </div>

        <AccountMenu variant="sidebar" />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const current = appNav.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  const currentLabel =
    current?.label ??
    (pathname === "/profile" ? "Profil Saya" : null);

  return (
    <div className="noise-overlay relative min-h-dvh bg-canvas">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-56 left-[38%] size-[560px] rounded-full bg-violet/[0.06] blur-[140px]" />
        <div className="absolute top-1/3 -right-40 size-[420px] rounded-full bg-blue/[0.05] blur-[120px]" />
      </div>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[268px] lg:block">
        <SidebarContent />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu navigasi"
          />
          <div className="animate-fade-in absolute inset-y-0 left-0 w-[286px] shadow-2xl">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="relative z-10 flex min-h-dvh flex-col lg:pl-[268px]">
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-white/[0.06] bg-canvas/75 px-4 backdrop-blur-xl sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex size-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-white/[0.06] hover:text-ink lg:hidden"
            aria-label="Buka navigasi"
          >
            <Menu className="size-5" />
          </button>

          <div className="flex min-w-0 items-center gap-2 text-[13px]">
            <span className="hidden text-faint sm:inline">Ruang kerja</span>
            <ChevronRight className="hidden size-3.5 text-faint/60 sm:inline" />
            <span className="truncate font-medium text-ink">
              {currentLabel ?? "Ruang kerja"}
            </span>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <GlobalSearch />
            <NotificationsMenu />
            <Link
              href="/help"
              className="flex size-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
              aria-label="Pusat bantuan"
            >
              <HelpCircle className="size-[18px]" />
            </Link>
            <span className="mx-1 hidden h-6 w-px bg-white/[0.08] sm:block" />
            <AccountMenu variant="topbar" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-5 pb-24 sm:px-6 sm:py-6 lg:px-8 lg:pb-8">
          {children}
        </main>

        <footer className="px-4 pb-[calc(5.25rem+env(safe-area-inset-bottom))] sm:px-6 lg:px-8 lg:pb-5">
          <div className="mx-auto flex w-full max-w-[1480px] items-center justify-center border-t border-white/[0.06] pt-4 sm:justify-between">
            <p className="text-[11px] text-faint">
              Dikembangkan oleh{" "}
              <span className="font-medium text-violet-200/85">Syahrul Ramadhan</span>
            </p>
            <p className="hidden text-[11px] text-faint/70 sm:block">SakuMind AI</p>
          </div>
        </footer>
      </div>

      <nav
        data-app-bottom-nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#08080d]/95 backdrop-blur-xl lg:hidden"
        aria-label="Navigasi seluler"
      >
        <div className="grid h-16 grid-cols-5">
          {appNav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-[9.5px] font-medium transition-colors",
                  active ? "text-violet-soft" : "text-faint hover:text-muted",
                )}
              >
                <item.icon className="size-[18px]" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}


