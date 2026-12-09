import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  FileText,
  Mail,
  MessageSquare,
  MessagesSquare,
  PenLine,
  Plus,
  Sparkles,
  Zap,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { UserGreeting } from "@/components/auth/user-greeting";
import { StatCard } from "@/components/app/stat-card";
import { UsageChart } from "@/components/app/usage-chart";
import { ToolCard } from "@/components/tools/tool-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { historyItems } from "@/lib/data/content";
import { tools } from "@/lib/data/tools";
import { cn } from "@/lib/utils";

const quickActions = [
  { label: "Chat baru", hint: "Mulai dari awal", icon: MessageSquare, href: "/chat" as const },
  { label: "Ringkas dokumen", hint: "Panjang → singkat", icon: FileText, href: "/tools" as const },
  { label: "Tulis email", hint: "Susun balasan", icon: Mail, href: "/tools" as const },
  { label: "Periksa kode", hint: "Temukan masalah", icon: Code2, href: "/tools" as const },
];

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

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatCard
          label="Percakapan"
          value="128"
          hint="dibanding minggu lalu"
          trend={{ value: "12,4%", direction: "up" }}
          icon={MessageSquare}
          iconClassName="text-violet-soft"
        />
        <StatCard
          label="Pesan terkirim"
          value="1.842"
          hint="dibanding minggu lalu"
          trend={{ value: "8,1%", direction: "up" }}
          icon={MessagesSquare}
          iconClassName="text-blue-soft"
        />
        <StatCard
          label="Alat digunakan"
          value="37"
          hint="minggu ini"
          trend={{ value: "6", direction: "up" }}
          icon={Sparkles}
          iconClassName="text-cyan-300"
        />
        <StatCard
          label="Kuota kredit"
          value="2.000"
          hint="per bulan · paket Gratis"
          icon={Zap}
          iconClassName="text-amber-300"
        />
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <UsageChart />
        </div>

        <Card className="relative flex flex-col overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-violet/20 blur-[70px]"
          />
          <div className="relative flex flex-1 flex-col p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-[11.5px] font-medium text-muted">Paket Anda</h2>
                <Badge variant="neutral">Gratis</Badge>
              </div>
              <Link
                href="/settings"
                className="text-[10.5px] font-medium text-violet-soft transition-colors hover:text-white"
              >
                Kelola
              </Link>
            </div>

            <div className="mt-4">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[28px] leading-none font-semibold tracking-[-0.04em] text-ink tabular-nums">
                    2.000
                  </p>
                  <p className="mt-1.5 text-[11px] text-faint">kredit per bulan</p>
                </div>
                <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 font-mono text-[9.5px] text-muted">
                  Belum dilacak
                </span>
              </div>
              <Progress value={0} className="mt-4 h-1.5" aria-label="Kuota paket Gratis" />
              <div className="mt-2 flex items-center justify-between text-[9.5px] text-faint">
                <span>Pemakaian belum terhubung</span>
                <span>Paket Gratis</span>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 border-t border-white/[0.06] pt-4">
              {[
                { label: "Chat & riset", description: "Termasuk dalam paket" },
                { label: "Alat menulis", description: "Termasuk dalam paket" },
                { label: "Lainnya", description: "Termasuk dalam paket" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2.5">
                  <span className="text-[10px] text-faint">{row.label}</span>
                  <span className="text-[9.5px] text-muted">{row.description}</span>
                </div>
              ))}
            </div>

            <div className="mt-auto pt-5">
              <Link
                href="/settings"
                className={cn(buttonVariants({ variant: "primary", size: "sm" }), "group w-full")}
              >
                Tingkatkan ke Pro
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <p className="mt-2.5 flex items-center justify-center gap-1 text-[9.5px] text-faint">
                <Check className="size-2.5 text-emerald-300" />
                20.000 kredit · semua 8 alat
              </p>
            </div>
          </div>
        </Card>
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

          <div className="divide-y divide-white/[0.05]">
            {historyItems.slice(0, 4).map((item) => {
              const Icon = item.type === "chat" ? MessageSquare : PenLine;
              return (
                <Link
                  key={item.id}
                  href="/history"
                  className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-white/[0.025] sm:px-6"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-muted transition-colors group-hover:text-violet-soft">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-[12.5px] font-medium text-ink">{item.title}</p>
                      {item.pinned ? (
                        <span className="shrink-0 rounded border border-violet/20 bg-violet/10 px-1.5 py-0.5 text-[8px] font-medium text-violet-soft">
                          DISEMATKAN
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-[10.5px] text-faint">
                      {item.source} · {item.messages} pesan
                    </p>
                  </div>
                  <div className="hidden shrink-0 text-right sm:block">
                    <p className="text-[10px] text-muted">{item.date}</p>
                    <p className="text-[9.5px] text-faint">{item.time}</p>
                  </div>
                  <ArrowUpRight className="size-3.5 shrink-0 text-faint/50 transition-all group-hover:translate-x-0.5 group-hover:text-muted" />
                </Link>
              );
            })}
          </div>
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
                  Tekan{" "}
                  <kbd className="rounded border border-white/10 bg-white/[0.05] px-1 py-0.5 font-mono text-[9px] text-ink">
                    N
                  </kbd>{" "}
                  di mana saja untuk memulai chat baru tanpa meninggalkan halaman.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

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
