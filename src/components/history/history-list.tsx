"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Download,
  History as HistoryIcon,
  MessageSquare,
  Search,
  SearchX,
  Sparkles,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { historyItems, type HistoryItem, type HistoryType } from "@/lib/data/content";
import { cn } from "@/lib/utils";

type Filter = "all" | "chat" | "tool" | "pinned";

const filters: Array<{ value: Filter; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "chat", label: "Chat" },
  { value: "tool", label: "Alat" },
  { value: "pinned", label: "Disematkan" },
];

const typeLabels: Record<HistoryType, string> = {
  chat: "AI Chat",
  tool: "Alat AI",
  document: "Dokumen",
};

export function HistoryList() {
  const [items, setItems] = useState<HistoryItem[]>(historyItems);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return items.filter((item) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "pinned" ? item.pinned : item.type === filter);
      const matchesQuery =
        !normalized ||
        item.title.toLowerCase().includes(normalized) ||
        item.preview.toLowerCase().includes(normalized) ||
        item.source.toLowerCase().includes(normalized);
      return matchesFilter && matchesQuery;
    });
  }, [items, query, filter]);

  const groups = useMemo(() => {
    const map = new Map<string, HistoryItem[]>();
    for (const item of filtered) {
      const bucket = map.get(item.date) ?? [];
      bucket.push(item);
      map.set(item.date, bucket);
    }
    return Array.from(map.entries());
  }, [filtered]);

  function togglePin(id: string) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item)),
    );
  }

  function exportHistory() {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sakumind-history.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const counts = {
    all: items.length,
    chat: items.filter((item) => item.type === "chat").length,
    tool: items.filter((item) => item.type === "tool").length,
    pinned: items.filter((item) => item.pinned).length,
  };

  return (
    <div>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-medium transition-colors",
                filter === item.value
                  ? "border-violet/25 bg-violet/12 text-violet-soft"
                  : "border-white/[0.07] bg-white/[0.02] text-faint hover:border-white/[0.12] hover:text-muted",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded px-1 py-0.5 font-mono text-[8.5px]",
                  filter === item.value
                    ? "bg-violet/20 text-violet-soft"
                    : "bg-white/[0.05] text-faint",
                )}
              >
                {counts[item.value]}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-faint" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari riwayat…"
              aria-label="Cari riwayat"
              className="h-9 w-full rounded-xl border border-white/[0.09] bg-white/[0.03] pr-3 pl-9 text-[11.5px] text-ink outline-none transition-colors placeholder:text-faint hover:border-white/[0.14] focus:border-violet/40"
            />
          </div>
          <Button variant="secondary" size="sm" onClick={exportHistory}>
            <Download className="size-3.5" />
            Ekspor
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-surface/40 px-6 py-16 text-center">
          <span className="flex size-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-faint">
            <SearchX className="size-5" />
          </span>
          <p className="mt-4 text-[13px] font-medium text-ink">Belum ada apa pun di sini</p>
          <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-faint">
            Coba pencarian lain, atau mulai percakapan baru — semua yang Anda buat
            akan muncul di linimasa ini.
          </p>
          <Link
            href="/chat"
            className="mt-4 inline-flex items-center gap-1 text-[11px] font-medium text-violet-soft hover:text-white"
          >
            Mulai chat
            <ArrowUpRight className="size-3" />
          </Link>
        </div>
      ) : (
        <div className="mt-5 space-y-6">
          {groups.map(([date, group]) => (
            <section key={date}>
              <div className="mb-2 flex items-center gap-2.5">
                <h2 className="text-[10px] font-medium tracking-[0.13em] text-faint uppercase">
                  {date}
                </h2>
                <span className="h-px flex-1 bg-white/[0.05]" />
                <span className="font-mono text-[9px] text-faint/70">
                  {String(group.length).padStart(2, "0")}
                </span>
              </div>

              <div className="space-y-2">
                {group.map((item) => (
                  <div
                    key={item.id}
                    className="group relative flex items-start gap-3 rounded-xl border border-white/[0.06] bg-surface/55 p-3.5 transition-colors hover:border-white/[0.12] hover:bg-surface-2/70 sm:items-center"
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border sm:mt-0",
                        item.type === "chat"
                          ? "border-violet/20 bg-violet/10 text-violet-soft"
                          : "border-blue/20 bg-blue/10 text-blue-soft",
                      )}
                    >
                      {item.type === "chat" ? (
                        <MessageSquare className="size-4" />
                      ) : (
                        <Sparkles className="size-4" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-1.5">
                        <Link
                          href={item.type === "chat" ? "/chat" : "/tools"}
                          className="line-clamp-2 min-w-0 text-[12.5px] font-medium text-ink transition-colors hover:text-violet-soft"
                        >
                          {item.title}
                        </Link>
                        {item.pinned ? (
                          <span className="mt-0.5 shrink-0 rounded border border-violet/20 bg-violet/10 px-1.5 py-0.5 text-[8px] font-medium text-violet-soft">
                            DISEMATKAN
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 line-clamp-1 text-[10.5px] leading-relaxed text-faint">
                        {item.preview}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[9px] text-faint/80">
                        <span className="text-muted/80">{item.source}</span>
                        <span className="size-0.5 rounded-full bg-white/15" />
                        <span>{item.time}</span>
                        <span className="size-0.5 rounded-full bg-white/15" />
                        <span>{item.messages} pesan</span>
                        <span className="hidden rounded border border-white/[0.07] px-1.5 py-0.5 text-[8px] sm:inline">
                          {typeLabels[item.type]}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => togglePin(item.id)}
                        className={cn(
                          "flex size-8 items-center justify-center rounded-lg transition-colors",
                          item.pinned
                            ? "text-violet-soft"
                            : "text-faint/60 hover:bg-white/[0.05] hover:text-muted",
                        )}
                        aria-label={item.pinned ? "Lepas sematan" : "Sematkan item"}
                        aria-pressed={Boolean(item.pinned)}
                      >
                        <Star className={cn("size-3.5", item.pinned && "fill-current")} />
                      </button>
                      <Link
                        href={item.type === "chat" ? "/chat" : "/tools"}
                        className="flex size-8 items-center justify-center rounded-lg text-faint/60 transition-colors hover:bg-white/[0.05] hover:text-ink"
                        aria-label={`Buka ${item.title}`}
                      >
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
        <span className="flex items-center gap-2 text-[10px] text-faint">
          <HistoryIcon className="size-3.5" />
          Riwayat masih disimpan lokal. Sinkronisasi basis data hadir bersama Supabase.
        </span>
        <Badge variant="neutral" className="hidden sm:inline-flex">
          {filtered.length} ditampilkan
        </Badge>
      </div>
    </div>
  );
}
