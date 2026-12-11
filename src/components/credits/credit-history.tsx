"use client";

import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Coins, Image as ImageIcon, MessageSquare, RefreshCw } from "lucide-react";
import { useCredits } from "@/components/credits/credit-provider";
import { fetchCreditHistory, type CreditTransactionItem } from "@/lib/credits/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

function formatCredits(value: number) {
  return new Intl.NumberFormat("id-ID").format(Math.max(0, value));
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function featureLabel(tx: CreditTransactionItem) {
  if (tx.type === "reset") return "Reset kredit (24 jam)";
  if (tx.type === "refund") return "Pengembalian kredit";
  if (tx.feature === "image_generation" || tx.type === "image") return "Pembuatan gambar";
  if (tx.feature === "chat" || tx.type === "chat") return "Chat AI";
  return tx.feature;
}

function featureIcon(tx: CreditTransactionItem) {
  if (tx.type === "reset") return RefreshCw;
  if (tx.type === "refund") return ArrowDownLeft;
  if (tx.feature === "image_generation" || tx.type === "image") return ImageIcon;
  return MessageSquare;
}

function statusLabel(status: CreditTransactionItem["status"]) {
  switch (status) {
    case "completed":
      return "Selesai";
    case "pending":
      return "Pending";
    case "failed":
      return "Gagal";
    case "refunded":
      return "Dikembalikan";
    default:
      return status;
  }
}

function statusVariant(status: CreditTransactionItem["status"]): "success" | "default" | "outline" | "neutral" {
  switch (status) {
    case "completed":
      return "success";
    case "pending":
      return "default";
    case "failed":
    case "refunded":
      return "neutral";
    default:
      return "neutral";
  }
}

export function CreditHistory() {
  const { credits, loading: creditsLoading, refresh } = useCredits();
  const [transactions, setTransactions] = useState<CreditTransactionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCreditHistory(100);
      setTransactions(data);
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal memuat riwayat kredit.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const data = await fetchCreditHistory(100);
        if (!active) return;
        setTransactions(data);
      } catch (caught) {
        if (!active) return;
        setError(caught instanceof Error ? caught.message : "Gagal memuat riwayat kredit.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const balance = credits?.balance ?? 0;
  const allowance = credits?.monthlyAllowance ?? 2000;
  const used = Math.max(0, allowance - balance);
  const percent = allowance > 0 ? Math.min(100, Math.max(0, (used / allowance) * 100)) : 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium tracking-[0.12em] text-faint uppercase">Saldo kredit</p>
              <p className="mt-2 text-[30px] font-semibold tracking-[-0.04em] text-ink tabular-nums">
                {creditsLoading ? "..." : formatCredits(used)}
                <span className="ml-2 text-[14px] font-medium text-muted">/ {formatCredits(allowance)}</span>
              </p>
              <p className="mt-1 text-[12px] text-muted">Kredit terpakai periode ini ({credits?.planLabel ?? "Paket Gratis"}).</p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl border border-violet/20 bg-violet/10 text-violet-soft">
              <Coins className="size-4.5" />
            </span>
          </div>
          <Progress value={percent} className="mt-5 h-1.5" aria-label="Sisa kredit" />
          <div className="mt-2 flex items-center justify-between text-[10.5px] text-faint">
            <span>Terpakai {formatCredits(used)} kredit</span>
            <span>Sisa {formatCredits(balance)} kredit</span>
          </div>
        </Card>

        <Card className="p-5">
          <p className="text-[11px] font-medium tracking-[0.12em] text-faint uppercase">Periode</p>
          <p className="mt-3 text-[13px] font-medium text-ink">Reset otomatis setiap 24 jam</p>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            Kredit gratis direset otomatis setiap 24 jam. Penggunaan AI dicatat di server dan saldo tidak bisa menjadi negatif.
          </p>
          {credits?.periodEnd ? (
            <p className="mt-3 text-[10.5px] text-faint">
              Reset berikutnya: <span className="text-muted">{formatDate(credits.periodEnd)}</span>
            </p>
          ) : null}
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => void load()}>
            <RefreshCw className="size-3.5" />
            Muat ulang
          </Button>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-4">
          <div>
            <h2 className="text-[14px] font-semibold tracking-tight text-ink">Riwayat penggunaan</h2>
            <p className="mt-1 text-[11px] text-faint">Setiap penggunaan AI dicatat dengan saldo sebelum dan sesudah transaksi.</p>
          </div>
          <Badge variant="neutral">{transactions.length} transaksi</Badge>
        </div>

        {error ? (
          <div className="px-5 py-4 text-[12px] text-red-200">{error}</div>
        ) : null}

        {loading ? (
          <div className="px-5 py-10 text-center text-[12px] text-muted">Memuat riwayat kredit...</div>
        ) : transactions.length === 0 ? (
          <div className="px-5 py-10 text-center text-[12px] text-muted">Belum ada transaksi kredit.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead>
                <tr className="border-b border-white/[0.06] text-[10px] tracking-[0.1em] text-faint uppercase">
                  <th className="px-5 py-3 font-medium">Waktu</th>
                  <th className="px-5 py-3 font-medium">Fitur</th>
                  <th className="px-5 py-3 font-medium">Model</th>
                  <th className="px-5 py-3 font-medium">Kredit</th>
                  <th className="px-5 py-3 font-medium">Saldo</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const Icon = featureIcon(tx);
                  const isCreditIn = tx.type === "refund" || tx.type === "reset";
                  return (
                    <tr key={tx.id} className="border-b border-white/[0.04] align-middle">
                      <td className="px-5 py-3 text-[11px] whitespace-nowrap text-muted">{formatDate(tx.created_at)}</td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-2 text-[11.5px] text-ink">
                          <span className="flex size-6 items-center justify-center rounded-md border border-white/[0.07] bg-white/[0.03] text-faint">
                            <Icon className="size-3.5" />
                          </span>
                          {featureLabel(tx)}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-[11px] text-muted">{tx.model || "â€”"}</td>
                      <td className="px-5 py-3 text-[11px] font-medium whitespace-nowrap">
                        {tx.type === "reset" ? (
                          <span className="text-emerald-300">Reset ke {formatCredits(tx.balance_after)}</span>
                        ) : isCreditIn ? (
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <ArrowDownLeft className="size-3" />
                            +{formatCredits(tx.amount)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-200">
                            <ArrowUpRight className="size-3" />
                            -{formatCredits(tx.amount)}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-[11px] whitespace-nowrap text-muted tabular-nums">
                        {formatCredits(tx.balance_before)} â†’ {formatCredits(tx.balance_after)}
                      </td>
                      <td className="px-5 py-3">
                        <Badge variant={statusVariant(tx.status)} dot>
                          {statusLabel(tx.status)}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}


