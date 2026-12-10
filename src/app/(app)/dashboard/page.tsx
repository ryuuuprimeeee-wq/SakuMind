import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowUpRight,
  Code2,
  FileText,
  Mail,
  MessageSquare,
  MessagesSquare,
  Plus,
  Sparkles,
  Wrench,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { UserGreeting } from "@/components/auth/user-greeting";
import { StatCard } from "@/components/app/stat-card";
import { UsageChart } from "@/components/app/usage-chart";
import { ToolCard } from "@/components/tools/tool-card";
import { CreditCard } from "@/components/credits/credit-card";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDashboardStats } from "@/lib/dashboard/server";
import { tools } from "@/lib/data/tools";
import { cn } from "@/lib/utils";

const quickActions = [
  { label: "Chat baru", hint: "Mulai dari awal", icon: MessageSquare, href: "/chat" as const },
  { label: "Ringkas dokumen", hint: "Panjang jadi singkat", icon: FileText, href: "/tools" as const },
  { label: "Tulis email", hint: "Susun balasan", icon: Mail, href: "/tools" as const },
  { label: "Periksa kode", hint: "Temukan masalah", icon: Code2, href: "/tools" as const },
];

function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value);
}

function formatRelative(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(d);
}

async function DashboardStatsSection() {
  const stats = await getDashboardStats().catch(() => null);

  const conversations = stats?.conversations ?? 0;
  const userMessages = stats?.userMessages ?? 0;
  const toolConversations = stats?.toolConversations ?? 0;
  const creditsUsed = stats?.credits?.used ?? 0;
  const allowance = stats?.credits?.allowance ?? 2000;
  const hasAnyActivity = conversations > 0 || userMessages > 0 || creditsUsed > 0;

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard
          label="Percakapan"
          value={formatNumber(conversations)}
          hint="total percakapan Anda"
          icon={MessageSquare}
          iconClassName="text-violet-soft"
        />
        <StatCard
          label="Pesan terkirim"
          value={formatNumber(userMessages)}
          hint="pesan pengguna tersimpan"
          icon={MessagesSquare}
          iconClassName="text-blue-soft"
        />
        <StatCard
          label="Alat digunakan"
          value={formatNumber(toolConversations)}
          hint="percakapan AI Tools"
          icon={Wrench}
          iconClassName="text-cyan-300"
        />
        <StatCard
          label="Kuota kredit"
          value={formatNumber(allowance)}
          hint={stats?.credits ? `${formatNumber(creditsUsed)} terpakai / 24 jam` : "per 24 jam (paket Gratis)"}
          icon={Sparkles}
          iconClassName="text-amber-300"
        />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {hasAnyActivity || (stats?.weekly.total ?? 0) > 0 ? (
            <UsageChart
              days={stats?.weekly.days ?? []}
              total={stats?.weekly.total ?? 0}
              changePercent={stats?.weekly.changePercent ?? null}
              distribution={stats?.distribution ?? { chatPct: 0, toolsPct: 0, otherPct: 0 }}
            />
          ) : (
            <Card className="flex h-full min-h-[280px] flex-col items-center justify-center p-8 text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-faint">
                <Sparkles className="size-5" />
              </div>
              <p className="mt-4 text-[14px] font-medium text-ink">Belum ada aktivitas minggu ini</p>
              <p className="mt-1 max-w-sm text-[11px] leading-relaxed text-faint">
                Mulai percakapan AI Chat atau gunakan AI Tools. Statistik penggunaan akan muncul otomatis di sini.
              </p>
              <Link href="/chat" className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "mt-4")}>
                Mulai chat
              </Link>
            </Card>
          )}
        </div>

        <div className="flex flex-col">
          <CreditCard />
        </div>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-[14px] font-semibold tracking-tight text-ink">
                Percakapan terbaru
              </h2>
              <p className="mt-0.5 text-[10.5px] text-faint">Lanjutkan yang sudah dimulai</p>
            </div>
            <Link
              href="/history"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-muted transition-colors hover:text-ink"
            >
              Lihat semua
              <ArrowUpRight className="size-3" />
            </Link>
          </div>

          {stats?.recentConversations.length ? (
            <div className="divide-y divide-white/[0.05]">
              {stats.recentConversations.map((item) => {
                const Icon = item.kind === "tool" ? Wrench : MessageSquare;
                const href = item.kind === "tool" ? `/tools?c=${item.id}` : `/chat?c=${item.id}`;
                return (
                  <Link
                    key={item.id}
                    href={href}
                    className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-white/[0.025] sm:px-6"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-muted transition-colors group-hover:text-violet-soft">
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[12.5px] font-medium text-ink">{item.title}</p>
                        <span className="shrink-0 rounded border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 text-[8px] font-medium text-muted">
                          {item.kind === "tool" ? (item.tool_id || "AI TOOL") : "AI CHAT"}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[10.5px] text-faint">
                        Diperbarui {formatRelative(item.updated_at)}
                      </p>
                    </div>
                    <ArrowUpRight className="size-3.5 shrink-0 text-faint/50 transition-all group-hover:translate-x-0.5 group-hover:text-muted" />
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-[12px] text-muted">Belum ada percakapan.</p>
              <p className="mt-1 text-[10.5px] text-faint">Percakapan AI Chat dan AI Tools Anda akan muncul di sini.</p>
            </div>
          )}
        </Card>

        <div className="grid gap-3">
          <Card>
            <div className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-semibold tracking-tight text-ink">Aksi cepat</h2>
                <Sparkles className="size-3.5 text-faint" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {quickActions.map((action) => (
                  <Link
                    key={action.label}
                    href={action.href}
                    className="group rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 transition-colors hover:border-white/[0.14] hover:bg-white/[0.04]"
                  >
                    <span className="flex size-7 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-muted transition-colors group-hover:text-violet-soft">
                      <action.icon className="size-3.5" />
                    </span>
                    <p className="mt-2.5 text-[11.5px] font-medium text-ink">{action.label}</p>
                    <p className="mt-0.5 text-[9px] text-faint">{action.hint}</p>
                  </Link>
                ))}
              </div>
            </div>
          </Card>

          <div className="relative overflow-hidden rounded-2xl border border-violet/15 bg-linear-to-br from-violet/[0.12] via-surface to-blue/[0.06] p-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 -right-6 size-24 rounded-full bg-violet/20 blur-2xl"
            />
            <div className="relative flex items-start gap-2.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-violet/25 bg-violet/15 text-violet-soft">
                <Sparkles className="size-3.5" />
              </span>
              <div>
                <p className="text-[11.5px] font-medium text-ink">Tips singkat</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                  Gunakan{" "}
                  <kbd className="rounded border border-white/10 bg-white/[0.05] px-1 py-0.5 font-mono text-[9px] text-ink">
                    AI Tools
                  </kbd>{" "}
                  untuk tugas spesifik seperti merangkum, menulis email, atau memeriksa kode.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function StatsLoading() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-[112px] animate-pulse rounded-2xl border border-white/[0.07] bg-surface/70" />
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        <div className="h-[320px] animate-pulse rounded-2xl border border-white/[0.07] bg-surface/70 lg:col-span-2" />
        <div className="h-[320px] animate-pulse rounded-2xl border border-white/[0.07] bg-surface/70" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Ringkasan ruang kerja"
        title={<UserGreeting />}
        description="Berikut aktivitas di ruang kerja Anda. Lanjutkan yang sudah dimulai, atau mulai sesuatu yang baru."
        actions={
          <>
            <Link
              href="/chat"
              className={cn(buttonVariants({ variant: "primary", size: "md" }), "group")}
            >
              <Plus className="size-4" />
              Chat baru
            </Link>
            <Link
              href="/tools"
              className={buttonVariants({ variant: "secondary", size: "md" })}
            >
              <Sparkles className="size-4" />
              Jelajahi alat
            </Link>
          </>
        }
      />

      <Suspense fallback={<StatsLoading />}>
        <DashboardStatsSection />
      </Suspense>

      <div className="mt-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-ink">Perangkat alat Anda</h2>
            <p className="mt-0.5 text-[11px] text-faint">Langsung ke alur kerja yang fokus</p>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-muted transition-colors hover:text-ink"
          >
            Semua alat
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {tools.slice(0, 4).map((tool) => (
            <ToolCard key={tool.slug} tool={tool} compact />
          ))}
        </div>
      </div>
    </div>
  );
}
