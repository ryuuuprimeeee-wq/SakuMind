"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  CornerDownLeft,
  FileText,
  MessageSquare,
  Search,
  Sparkles,
} from "lucide-react";
import { appNav, secondaryNav } from "@/lib/data/navigation";
import { historyItems } from "@/lib/data/content";
import { tools } from "@/lib/data/tools";
import { cn } from "@/lib/utils";

type SearchEntry = {
  label: string;
  description: string;
  href: string;
  group: "Halaman" | "Fitur" | "Percakapan";
  keywords?: string;
};

const pageEntries: SearchEntry[] = [
  ...appNav.map((item) => ({
    label: item.label,
    description: item.description,
    href: item.href,
    group: "Halaman" as const,
  })),
  ...secondaryNav.map((item) => ({
    label: item.label,
    description: item.description,
    href: item.href,
    group: "Halaman" as const,
  })),
];

const featureEntries: SearchEntry[] = tools.map((tool) => ({
  label: tool.name,
  description: tool.tagline,
  href: "/tools",
  group: "Fitur" as const,
  keywords: tool.category,
}));

const conversationEntries: SearchEntry[] = historyItems.map((item) => ({
  label: item.title,
  description: item.preview,
  href: item.type === "chat" ? "/chat" : "/history",
  group: "Percakapan" as const,
  keywords: item.source,
}));

const allEntries = [...pageEntries, ...featureEntries, ...conversationEntries];

const groupIcons = {
  Halaman: FileText,
  Fitur: Sparkles,
  Percakapan: MessageSquare,
};

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const groups = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const matches = normalized
      ? allEntries.filter((entry) =>
          `${entry.label} ${entry.description} ${entry.keywords ?? ""}`
            .toLowerCase()
            .includes(normalized),
        )
      : allEntries;

    const order: Array<SearchEntry["group"]> = ["Halaman", "Fitur", "Percakapan"];
    return order
      .map((group) => ({
        group,
        items: matches.filter((entry) => entry.group === group).slice(0, 5),
      }))
      .filter((section) => section.items.length > 0);
  }, [query]);

  const total = groups.reduce((count, section) => count + section.items.length, 0);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-9 w-52 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 text-[12.5px] text-faint transition-colors hover:border-white/[0.14] hover:text-muted md:flex xl:w-60"
        aria-label="Cari halaman, fitur, atau percakapan"
      >
        <Search className="size-3.5" />
        <span className="truncate">Cari apa saja…</span>
        <kbd className="ml-auto rounded border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9.5px] text-faint">
          Ctrl K
        </kbd>
      </button>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex size-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-white/[0.06] hover:text-ink md:hidden"
        aria-label="Cari halaman, fitur, atau percakapan"
      >
        <Search className="size-[18px]" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="animate-fade-in absolute inset-0 bg-black/70 backdrop-blur-sm"
            aria-label="Tutup pencarian"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pencarian"
            className="animate-scale-in relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0b0b12] shadow-[0_40px_120px_-30px_rgba(0,0,0,1)]"
          >
            <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-4">
              <Search className="size-4 shrink-0 text-faint" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari halaman, fitur, atau percakapan…"
                className="h-13 min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-faint"
                aria-label="Kata kunci pencarian"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[9px] text-faint transition-colors hover:text-muted"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[58vh] overflow-y-auto p-2">
              {total === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-[12.5px] font-medium text-ink">Tidak ada hasil</p>
                  <p className="mt-1 text-[10.5px] text-faint">
                    Coba kata kunci lain, misalnya “belajar”, “terjemahan”, atau
                    “pengaturan”.
                  </p>
                </div>
              ) : (
                groups.map((section) => {
                  const Icon = groupIcons[section.group];
                  return (
                    <div key={section.group} className="mb-1">
                      <p className="px-2.5 py-1.5 text-[9px] font-medium tracking-[0.13em] text-faint uppercase">
                        {section.group}
                      </p>
                      {section.items.map((entry) => (
                        <Link
                          key={`${entry.group}-${entry.label}`}
                          href={entry.href}
                          onClick={() => {
                            setOpen(false);
                            setQuery("");
                          }}
                          className={cn(
                            "group flex items-center gap-2.5 rounded-lg px-2.5 py-2 transition-colors",
                            "hover:bg-white/[0.05]",
                          )}
                        >
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-white/[0.07] bg-white/[0.03] text-faint transition-colors group-hover:text-violet-soft">
                            <Icon className="size-3.5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[11.5px] font-medium text-ink">
                              {entry.label}
                            </span>
                            <span className="mt-0.5 block truncate text-[9.5px] text-faint">
                              {entry.description}
                            </span>
                          </span>
                          <ArrowUpRight className="size-3 shrink-0 text-faint/50" />
                        </Link>
                      ))}
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-2.5 text-[9px] text-faint">
              <span className="flex items-center gap-1">
                <CornerDownLeft className="size-2.5" />
                Klik hasil untuk membuka
              </span>
              <span>Halaman · Fitur · Percakapan</span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
