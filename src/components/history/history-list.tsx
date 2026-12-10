"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, MessageSquare, Search, SearchX, Trash2, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ConversationItem = {
  id: string;
  title: string;
  kind: "chat" | "tool";
  tool_id: string | null;
  model: string | null;
  created_at: string;
  updated_at: string;
  last_message?: string | null;
  last_message_role?: string | null;
};

type Filter = "all" | "chat" | "tool";

const filters: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "chat", label: "AI Chat" },
  { value: "tool", label: "AI Tools" },
];

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function HistoryList() {
  const [items, setItems] = useState<ConversationItem[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch("/api/conversations", { cache: "no-store" });
        const payload = await res.json().catch(() => null) as { conversations?: ConversationItem[]; error?: { message?: string } } | null;
        if (!active) return;
        if (!res.ok) throw new Error(payload?.error?.message || "Gagal memuat riwayat.");
        setItems(payload?.conversations ?? []);
      } catch (e) {
        if (!active) return;
        setError(e instanceof Error ? e.message : "Gagal memuat riwayat.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesFilter = filter === "all" || item.kind === filter;
      const matchesQuery = !q || item.title.toLowerCase().includes(q) || (item.tool_id ?? "").toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [items, query, filter]);

  async function remove(id: string) {
    if (!confirm("Hapus percakapan ini? Tindakan ini tidak bisa dibatalkan.")) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/conversations/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus percakapan.");
      setItems((cur) => cur.filter((x) => x.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menghapus percakapan.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari riwayat..."
              className="h-10 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] pr-3 pl-9 text-[12px] text-ink outline-none placeholder:text-faint focus:border-violet/35"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-[11px] font-medium transition-colors",
                  filter === f.value ? "border-violet/30 bg-violet/10 text-violet-soft" : "border-white/[0.08] bg-white/[0.02] text-muted hover:text-ink",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {error ? <div className="rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-[12px] text-red-200">{error}</div> : null}

      {loading ? (
        <Card className="p-8 text-center text-[12px] text-muted">Memuat riwayat...</Card>
      ) : filtered.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-10 text-center">
          <SearchX className="size-5 text-faint" />
          <p className="mt-3 text-[13px] font-medium text-ink">Belum ada riwayat</p>
          <p className="mt-1 text-[11px] text-faint">Percakapan AI Chat dan AI Tools akan muncul di sini.</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => {
            const href = item.kind === "tool" ? `/tools?c=${item.id}` : `/chat?c=${item.id}`;
            return (
              <Card key={item.id} className="flex items-center gap-3 p-4">
                <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl border", item.kind === "tool" ? "border-blue/20 bg-blue/10 text-blue-soft" : "border-violet/20 bg-violet/10 text-violet-soft")}>
                  {item.kind === "tool" ? <Wrench className="size-4" /> : <MessageSquare className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[13px] font-medium text-ink">{item.title}</p>
                    <Badge variant={item.kind === "tool" ? "blue" : "default"}>{item.kind === "tool" ? (item.tool_id || "AI Tool") : "AI Chat"}</Badge>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-faint">{item.last_message || "Belum ada pesan."}</p>
                  <p className="mt-0.5 text-[10px] text-faint/80">Diperbarui {formatDate(item.updated_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={href} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 text-[10.5px] font-medium text-muted transition-colors hover:text-ink">
                    Buka
                    <ArrowUpRight className="size-3.5" />
                  </Link>
                  <Button variant="ghost" size="sm" onClick={() => void remove(item.id)} disabled={deletingId === item.id} aria-label="Hapus percakapan">
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

