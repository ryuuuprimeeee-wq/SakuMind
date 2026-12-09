"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Search,
  SearchX,
  Sparkles,
  Square,
  Wand2,
  X,
} from "lucide-react";
import { ToolCard, toolAccentStyles } from "@/components/tools/tool-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ChatRequestError, streamChat } from "@/lib/ai/stream-client";
import { toolCategories, tools, type Tool, type ToolCategory } from "@/lib/data/tools";
import { cn } from "@/lib/utils";

const tones = ["Seimbang", "Percaya diri", "Ramah", "Ringkas"];
const lengths = ["Pendek", "Sedang", "Panjang"];

export function ToolsExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"Semua" | ToolCategory>("Semua");
  const [activeTool, setActiveTool] = useState<Tool | null>(null);
  const [prompt, setPrompt] = useState("");
  const [tone, setTone] = useState("Seimbang");
  const [length, setLength] = useState("Sedang");
  const [output, setOutput] = useState("");
  const [generating, setGenerating] = useState(false);
  const [toolError, setToolError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesCategory = category === "Semua" || tool.category === category;
      const matchesQuery =
        !normalized ||
        tool.name.toLowerCase().includes(normalized) ||
        tool.tagline.toLowerCase().includes(normalized) ||
        tool.category.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  useEffect(() => {
    if (!activeTool) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        abortRef.current?.abort();
        abortRef.current = null;
        setGenerating(false);
        setActiveTool(null);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    document.body.dataset.overlay = "true";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      delete document.body.dataset.overlay;
    };
  }, [activeTool]);

  function openTool(tool: Tool) {
    abortRef.current?.abort();
    abortRef.current = null;
    setPrompt("");
    setTone("Seimbang");
    setLength("Sedang");
    setOutput("");
    setToolError(null);
    setGenerating(false);
    setCopied(false);
    setActiveTool(tool);
  }

  function closeTool() {
    abortRef.current?.abort();
    abortRef.current = null;
    setGenerating(false);
    setActiveTool(null);
  }

  function stopGeneration() {
    abortRef.current?.abort();
    abortRef.current = null;
    setGenerating(false);
  }

  async function generate() {
    if (!activeTool || generating || !prompt.trim()) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setOutput("");
    setToolError(null);
    setCopied(false);
    setGenerating(true);

    const instruction = [
      `Kamu menjalankan alat "${activeTool.name}" (${activeTool.tagline}) di SakuMind AI.`,
      `Permintaan pengguna: ${prompt.trim()}`,
      `Nada: ${tone}. Panjang: ${length}.`,
      "Berikan hasil akhir yang siap dipakai dalam Bahasa Indonesia.",
      'Jangan membuka dengan basa-basi seperti "Tentu" dan jangan menjelaskan proses. Langsung berikan hasilnya.',
      "Gunakan Markdown sederhana bila membantu.",
    ].join("\n");

    try {
      await streamChat({
        messages: [{ role: "user", content: instruction }],
        model: "saku-1",
        signal: controller.signal,
        onDelta: (text) => setOutput((current) => current + text),
      });
    } catch (caught) {
      if (controller.signal.aborted) return;
      setToolError(
        caught instanceof ChatRequestError
          ? caught.message
          : "Gagal membuat hasil. Coba lagi sebentar.",
      );
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setGenerating(false);
    }
  }

  async function copyOutput() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  const showResult = Boolean(output) || generating || Boolean(toolError);

  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-[280px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari alat AIâ€¦"
            aria-label="Cari alat AI"
            className="h-9 w-full rounded-xl border border-white/[0.09] bg-white/[0.03] pr-3 pl-9 text-[12px] text-ink outline-none transition-colors placeholder:text-faint hover:border-white/[0.14] focus:border-violet/40"
          />
        </div>

        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:pb-0">
          {toolCategories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "shrink-0 rounded-lg border px-2.5 py-1.5 text-[10.5px] font-medium transition-colors",
                category === item
                  ? "border-violet/25 bg-violet/12 text-violet-soft"
                  : "border-white/[0.07] bg-white/[0.02] text-faint hover:border-white/[0.12] hover:text-muted",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-[10px] text-faint">
          Menampilkan <span className="text-muted">{filtered.length}</span> dari {tools.length} alat
        </p>
        <p className="hidden items-center gap-1.5 text-[10px] text-faint sm:flex">
          <span className="size-1 rounded-full bg-emerald-400" />
          Ditenagai SakuMind AI
        </p>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} onOpen={openTool} />
          ))}
        </div>
      ) : (
        <div className="mt-3 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-surface/40 px-6 py-16 text-center">
          <span className="flex size-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-faint">
            <SearchX className="size-5" />
          </span>
          <p className="mt-4 text-[13px] font-medium text-ink">Alat tidak ditemukan</p>
          <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-faint">
            Coba kata kunci lain atau hapus filter kategori untuk melihat semua
            alat.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => {
              setQuery("");
              setCategory("Semua");
            }}
          >
            Hapus filter
          </Button>
        </div>
      )}

      {activeTool ? (
        <div className="fixed inset-0 z-[70] flex justify-end">
          <button
            type="button"
            onClick={closeTool}
            className="animate-fade-in absolute inset-0 bg-black/70 backdrop-blur-sm"
            aria-label="Tutup panel alat"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tool-panel-title"
            className="animate-slide-in relative flex h-full w-full max-w-[560px] flex-col border-l border-white/[0.1] bg-[#0a0a10] shadow-[-30px_0_80px_-30px_rgba(0,0,0,0.9)]"
          >
            <div className="flex shrink-0 items-start gap-3 border-b border-white/[0.07] p-5">
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl border",
                  toolAccentStyles[activeTool.accent].tile,
                )}
              >
                <activeTool.icon className="size-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2
                    id="tool-panel-title"
                    className="truncate text-[15px] font-semibold tracking-tight text-ink"
                  >
                    {activeTool.name}
                  </h2>
                  <Badge variant="neutral" className="hidden sm:inline-flex">
                    {activeTool.category}
                  </Badge>
                </div>
                <p className="mt-0.5 text-[11.5px] text-muted">{activeTool.tagline}</p>
              </div>
              <button
                type="button"
                onClick={closeTool}
                className="flex size-8 shrink-0 items-center justify-center rounded-lg text-faint transition-colors hover:bg-white/[0.06] hover:text-ink"
                aria-label="Tutup"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <p className="text-[12px] leading-relaxed text-muted">
                {activeTool.description}
              </p>

              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="tool-prompt">{activeTool.inputLabel}</Label>
                  <button
                    type="button"
                    onClick={() => setPrompt(activeTool.examplePrompt)}
                    className="inline-flex items-center gap-1 text-[10px] font-medium text-violet-soft/80 transition-colors hover:text-violet-soft"
                  >
                    <Wand2 className="size-3" />
                    Pakai contoh
                  </button>
                </div>
                <Textarea
                  id="tool-prompt"
                  rows={5}
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  placeholder={activeTool.placeholder}
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="space-y-2">
                  <Label htmlFor="tool-tone">Nada</Label>
                  <div className="relative">
                    <select
                      id="tool-tone"
                      value={tone}
                      onChange={(event) => setTone(event.target.value)}
                      className="h-10 w-full appearance-none rounded-xl border border-white/[0.1] bg-white/[0.035] px-3 pr-8 text-[11.5px] text-ink outline-none transition-colors focus:border-violet/40"
                    >
                      {tones.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-faint" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tool-length">Panjang</Label>
                  <div className="relative">
                    <select
                      id="tool-length"
                      value={length}
                      onChange={(event) => setLength(event.target.value)}
                      className="h-10 w-full appearance-none rounded-xl border border-white/[0.1] bg-white/[0.035] px-3 pr-8 text-[11.5px] text-ink outline-none transition-colors focus:border-violet/40"
                    >
                      {lengths.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-faint" />
                  </div>
                </div>
              </div>

              {showResult ? (
                <div className="animate-scale-in mt-5 overflow-hidden rounded-xl border border-violet/20 bg-violet/[0.04]">
                  <div className="flex items-center justify-between gap-2 border-b border-violet/15 px-3.5 py-2.5">
                    <span className="flex items-center gap-1.5 text-[10px] font-medium text-violet-soft">
                      <Sparkles className="size-3" />
                      Hasil
                    </span>
                    <div className="flex items-center gap-1.5">
                      {output ? (
                        <button
                          type="button"
                          onClick={copyOutput}
                          className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] text-faint transition-colors hover:bg-white/[0.05] hover:text-muted"
                        >
                          {copied ? (
                            <Check className="size-3 text-emerald-300" />
                          ) : (
                            <Copy className="size-3" />
                          )}
                          {copied ? "Tersalin" : "Salin"}
                        </button>
                      ) : null}
                      {generating ? (
                        <button
                          type="button"
                          onClick={stopGeneration}
                          className="flex items-center gap-1 rounded-md border border-white/[0.12] px-1.5 py-0.5 text-[9px] text-muted transition-colors hover:text-ink"
                        >
                          <Square className="size-2.5 fill-current" />
                          Hentikan
                        </button>
                      ) : null}
                      <Badge variant="default">AI</Badge>
                    </div>
                  </div>
                  <div className="min-h-[56px] p-3.5 text-[11.5px] leading-relaxed whitespace-pre-line text-ink/80">
                    {output ? (
                      <>
                        {output}
                        {generating ? (
                          <span className="ml-0.5 inline-block w-1 animate-pulse text-violet-soft">
                            â–
                          </span>
                        ) : null}
                      </>
                    ) : generating ? (
                      "Menyusun hasilâ€¦"
                    ) : null}
                  </div>
                  <div className="border-t border-violet/15 px-3.5 py-2 text-[9.5px] text-faint">
                    {toolError ? (
                      <span className="text-red-300">{toolError}</span>
                    ) : (
                      "Dihasilkan AI Â· periksa dan edit sebelum dipakai."
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="shrink-0 border-t border-white/[0.07] bg-white/[0.015] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="flex items-center justify-between gap-3">
                <p className="hidden text-[9.5px] text-faint sm:block">
                  Hasil dibuat oleh SakuMind AI
                </p>
                <Button
                  onClick={generate}
                  disabled={!prompt.trim() || generating}
                  className="group w-full sm:ml-auto sm:w-auto"
                >
                  <Sparkles className="size-3.5" />
                  {generating ? "Menyusunâ€¦" : activeTool.cta}
                </Button>
              </div>
              <p className="mt-2 text-center text-[9px] text-faint/70 sm:hidden">
                Hasil dibuat oleh AI Â· periksa sebelum dipakai
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
