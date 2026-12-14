"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUp,
  BookOpen,
  Briefcase,
  Bug,
  Calculator,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Database,
  FileText,
  Globe,
  GraduationCap,
  Layout,
  Lightbulb,
  Megaphone,
  Palette,
  PenLine,
  Plus,
  Presentation,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  Target,
  UserRound,
  X,
} from "lucide-react";
import { MarkdownMessage } from "@/components/chat/markdown-message";
import { useAuthUser } from "@/components/auth/auth-user-provider";
import { useCredits } from "@/components/credits/credit-provider";
import { Avatar } from "@/components/ui/avatar";
import { DEFAULT_MODEL_ID } from "@/lib/ai/models";
import {
  DEFAULT_TOOL_MODE,
  getToolMode,
  toolModeCategories,
  toolModes,
  type ToolModeId,
} from "@/lib/ai/models";
import { ChatRequestError, streamChat } from "@/lib/ai/stream-client";
import { AttachmentButton, AttachmentPreview, pickAttachments } from "@/components/chat/attachment-picker";
import type { ChatAttachment } from "@/lib/data/content";
import { cn } from "@/lib/utils";

type Role = "user" | "assistant";
type ChatMessage = { id: string; role: Role; content: string; attachments?: ChatAttachment[] };
const nowMs = () => Date.now();

type ChatStatus = "idle" | "waiting" | "streaming";

const modeIcons: Record<ToolModeId, typeof Sparkles> = {
  "general": Sparkles,
  "researcher": Search,
  "tutor": GraduationCap,
  "translator": Globe,
  "summarizer": FileText,
  "programmer": Code2,
  "frontend-developer": Layout,
  "backend-developer": Database,
  "uiux-designer": Palette,
  "data-analyst": BookOpen,
  "debugging-assistant": Bug,
  "writer": PenLine,
  "copywriter": Megaphone,
  "content-creator": Target,
  "creative-assistant": Lightbulb,
  "business-assistant": Briefcase,
  "presentation-assistant": Presentation,
  "math-assistant": Calculator,
  "career-assistant": UserRound,
  "study-planner": GraduationCap,
};

let messageSequence = 0;
function nextMessageId(prefix: string) {
  messageSequence += 1;
  return `${prefix}-${messageSequence}`;
}

function createGreeting(mode: ToolModeId): ChatMessage {
  return {
    id: nextMessageId("assistant"),
    role: "assistant",
    content: getToolMode(mode).greeting,
  };
}

export function ToolsWorkspace() {
  const { user } = useAuthUser();
  const { refresh: refreshCredits, setBalance } = useCredits();
  const searchParams = useSearchParams();
  const [conversationId, setConversationId] = useState<string | null>(searchParams.get("c"));
  const conversationIdRef = useRef<string | null>(searchParams.get("c"));
  const [mode, setMode] = useState<ToolModeId>(DEFAULT_TOOL_MODE);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createGreeting(DEFAULT_TOOL_MODE)]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [modeQuery, setModeQuery] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pendingAssistantIdRef = useRef<string | null>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  const busy = status !== "idle";
  const activeMode = getToolMode(mode);
  const ActiveIcon = modeIcons[mode];
  const showStarters = messages.length === 1 && messages[0].role === "assistant";

  const lastAssistantId = (() => {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      if (messages[index].role === "assistant") return messages[index].id;
    }
    return null;
  })();

  useEffect(() => {
    const c = searchParams.get("c");
    if (!c) return;
    let activeReq = true;
    void (async () => {
      try {
        const res = await fetch(`/api/conversations/${c}`, { cache: "no-store" });
        const payload = await res.json().catch(() => null) as { conversation?: { id: string; title: string; tool_id?: string|null }; messages?: Array<{ id: string; role: "user"|"assistant"; content: string }> } | null;
        const conversation = payload?.conversation;
        if (!activeReq || !res.ok || !conversation) return;
        const msgs: ChatMessage[] = (payload?.messages ?? []).map((m) => ({ id: m.id, role: m.role, content: m.content }));
        setMessages(msgs.length ? msgs : [createGreeting(mode)]);
        setConversationId(conversation.id);
        if (conversation.tool_id && toolModes.some((t)=>t.id===conversation.tool_id)) setMode(conversation.tool_id as ToolModeId);
      } catch {}
    })();
    return () => { activeReq = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [messages, status]);

  useEffect(() => {
    if (!pickerOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setPickerOpen(false);
    }
    function onPointerDown(event: MouseEvent) {
      if (!pickerRef.current) return;
      if (!pickerRef.current.contains(event.target as Node)) setPickerOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [pickerOpen]);

  const filteredModes = useMemo(() => {
    const q = modeQuery.trim().toLowerCase();
    if (!q) return toolModes;
    return toolModes.filter((item) => {
      const hay = `${item.label} ${item.hint} ${item.category}`.toLowerCase();
      return hay.includes(q);
    });
  }, [modeQuery]);

  const groupedModes = useMemo(() => {
    return toolModeCategories
      .map((category) => ({
        category,
        items: filteredModes.filter((item) => item.category === category),
      }))
      .filter((group) => group.items.length > 0);
  }, [filteredModes]);

  function appendDelta(assistantId: string, text: string) {
    setMessages((current) =>
      current.map((message) =>
        message.id === assistantId ? { ...message, content: message.content + text } : message,
      ),
    );
  }

  function removeEmptyAssistant(assistantId: string) {
    setMessages((current) =>
      current.filter((message) => !(message.id === assistantId && message.content.trim() === "")),
    );
  }

  function stop() {
    const pendingId = pendingAssistantIdRef.current;
    pendingAssistantIdRef.current = null;
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("idle");
    if (pendingId) removeEmptyAssistant(pendingId);
  }

  async function ensureConversationId(titleSeed: string) {
    const existing = conversationIdRef.current ?? conversationId;
    if (existing) return existing;
    try {
      const res = await fetch("/api/conversations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: titleSeed.slice(0, 80) || "Percakapan baru", kind: "tool", tool_id: mode }), signal: AbortSignal.timeout(10000) });
      const payload = await res.json().catch(() => null) as { conversation?: { id: string }; error?: { message?: string } } | null;
      const id = payload?.conversation?.id;
      if (res.ok && id) { conversationIdRef.current = id; setConversationId(id); window.history.replaceState(null, "", `/tools?c=${id}`); console.info("[tools-chat] conversation created", { id, mode }); return id; }
      console.error("[history] create conversation failed", { status: res.status, message: payload?.error?.message, mode });
    } catch (e) { console.error("[history] create conversation error", { mode, error: e instanceof Error ? e.message : String(e) }); }
    return null;
  }
  async function persistMessage(convId: string, role: "user"|"assistant", content: string, metadata?: Record<string, unknown>) {
    try {
      const res = await fetch(`/api/conversations/${convId}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role, content, metadata }), signal: AbortSignal.timeout(10000) });
      if (!res.ok) {
        const payload = await res.json().catch(() => null) as { error?: { message?: string } } | null;
        console.error("[history] save message failed", { status: res.status, message: payload?.error?.message, role });
      }
    } catch (e) { console.error("[history] save message error", { role, error: e instanceof Error ? e.message : String(e) }); }
  }

  async function run(history: ChatMessage[], assistantId: string, attachments?: ChatAttachment[], persist?: { convId: string | null; model: string }) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    pendingAssistantIdRef.current = assistantId;
    setError(null);
    setStatus("waiting");

    let finalText = "";
    const startedAt = nowMs();
    console.info("[tools-chat] send start", { mode, conversationId: persist?.convId ?? null, history: history.length, attachments: attachments?.length ?? 0 });
    try {
      await streamChat({
        messages: history.map(({ role: msgRole, content }) => ({ role: msgRole, content })),
        model: DEFAULT_MODEL_ID,
        mode,
        attachments: attachments?.map((a) => ({ dataUrl: a.dataUrl, mimeType: a.mimeType, name: a.name })),
        signal: controller.signal,
        onDelta: (text) => {
          if (finalText.length === 0) console.info("[tools-chat] first delta", { mode, ms: nowMs() - startedAt });
          finalText += text;
          setStatus((current) => (current === "waiting" ? "streaming" : current));
          appendDelta(assistantId, text);
        },
        onCredits: (next) => {
          setBalance(next.balance);
        },
      });
      console.info("[tools-chat] send done", { mode, ms: nowMs() - startedAt, chars: finalText.length });
      void refreshCredits();
      if (persist?.convId && finalText.trim()) await persistMessage(persist.convId, "assistant", finalText, { model: "saku-ai-tools", toolId: mode });
      setStatus("idle");
    } catch (caught) {
      if (controller.signal.aborted) {
        console.info("[tools-chat] send aborted", { mode, ms: nowMs() - startedAt, chars: finalText.length });
        if (persist?.convId && finalText.trim()) {
          await persistMessage(persist.convId, "assistant", finalText, { model: "saku-ai-tools", toolId: mode, stopped: true });
        }
        setStatus("idle");
        return;
      }
      const message = caught instanceof ChatRequestError
        ? caught.message
        : "Terjadi kesalahan saat menghubungi AI. Coba lagi.";
      console.error("[tools-chat] send failed", { mode, ms: nowMs() - startedAt, code: caught instanceof ChatRequestError ? caught.code : "unknown", message });
      setError(message);
      void refreshCredits();
      setStatus("idle");
      removeEmptyAssistant(assistantId);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      if (pendingAssistantIdRef.current === assistantId) pendingAssistantIdRef.current = null;
    }
  }

  function send(text: string) {
    const value = text.trim();
    const hasAttachments = pendingAttachments.length > 0;
    if ((!value && !hasAttachments) || busy) return;

    const attachments = hasAttachments ? [...pendingAttachments] : undefined;
    const userMessage: ChatMessage = {
      id: nextMessageId("user"),
      role: "user",
      content: value || "Tolong analisis lampiran ini.",
      attachments,
    };
    const assistantId = nextMessageId("assistant");
    const history = [...messages, userMessage];

    setMessages([...history, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setPendingAttachments([]);
    setStatus("waiting");
    setError(null);
    pendingAssistantIdRef.current = assistantId;
    void (async () => {
      try {
        const convId = await ensureConversationId(value || attachments?.[0]?.name || "Percakapan Tool");
        if (pendingAssistantIdRef.current !== assistantId) return;
        if (convId) {
          void persistMessage(convId, "user", userMessage.content, { toolId: mode, attachments: attachments?.map((a)=>({name:a.name,mimeType:a.mimeType,kind:a.mimeType.startsWith("image/")?"image":"document"})) });
        }
        await run(history, assistantId, attachments, { convId, model: mode });
      } catch (caught) {
        if (pendingAssistantIdRef.current !== assistantId) return;
        setError(caught instanceof Error ? caught.message : "Terjadi kesalahan. Coba lagi.");
        setStatus("idle");
        removeEmptyAssistant(assistantId);
        pendingAssistantIdRef.current = null;
      }
    })();
  }

  function regenerate() {
    if (busy) return;

    let lastUserIndex = -1;
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      if (messages[index].role === "user") {
        lastUserIndex = index;
        break;
      }
    }
    if (lastUserIndex === -1) return;

    const history = messages.slice(0, lastUserIndex + 1);
    const assistantId = nextMessageId("assistant");
    setMessages([...history, { id: assistantId, role: "assistant", content: "" }]);
    void run(history, assistantId);
  }

  function startNewChat(nextMode: ToolModeId = mode) {
    stop();
    setMode(nextMode);
    setMessages([createGreeting(nextMode)]);
    setInput("");
    setPendingAttachments([]);
    setError(null);
    setPickerOpen(false);
    setModeQuery("");
    setConversationId(null);
    conversationIdRef.current = null;
    window.history.replaceState(null, "", "/tools");
    inputRef.current?.focus();
  }

  function selectMode(nextMode: ToolModeId) {
    if (nextMode === mode) {
      setPickerOpen(false);
      return;
    }
    if (busy) return;
    // Switching mode starts a fresh conversation so instructions never mix.
    startNewChat(nextMode);
  }

  async function copyMessage(message: ChatMessage) {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setCopiedId(null);
    }
  }

  const statusLabel =
    status === "waiting" ? "menyiapkan jawaban" : status === "streaming" ? "menulis jawaban" : "siap membantu";

  return (
    <div className="flex min-h-[calc(100dvh-11.5rem)] flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-surface/45 shadow-[0_24px_80px_-40px_rgba(0,0,0,0.9)] lg:min-h-[calc(100dvh-8rem)]">
      <div className="shrink-0 border-b border-white/[0.06] px-4 py-3 sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-violet to-blue shadow-[0_2px_10px_-2px_rgba(139,92,246,0.7)]">
                <ActiveIcon className="size-3.5 text-white" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-[13px] font-medium text-ink">{activeMode.label}</p>
                  <span className="hidden rounded-md border border-white/[0.08] bg-white/[0.03] px-1.5 py-0.5 text-[9px] text-faint sm:inline-flex">
                    {activeMode.category}
                  </span>
                </div>
                <p className="flex items-center gap-1.5 text-[10px] text-faint">
                  <span className={cn("size-1 rounded-full", busy ? "bg-amber-400" : "bg-emerald-400")} />
                  {statusLabel}
                </p>
              </div>
            </div>
            <p className="mt-2 max-w-2xl text-[10.5px] leading-relaxed text-faint">{activeMode.hint}</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative" ref={pickerRef}>
              <button
                type="button"
                onClick={() => setPickerOpen((open) => !open)}
                disabled={busy}
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 text-[11px] font-medium text-muted transition-colors hover:border-white/[0.14] hover:text-ink disabled:opacity-60"
                aria-haspopup="dialog"
                aria-expanded={pickerOpen}
                aria-label="Pilih mode AI"
              >
                <ActiveIcon className="size-3.5 text-violet-soft" />
                <span className="max-w-[150px] truncate sm:max-w-[190px]">{activeMode.label}</span>
                <ChevronDown className={cn("size-3.5 text-faint transition-transform", pickerOpen && "rotate-180")} />
              </button>

              {pickerOpen ? (
                <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-white/[0.1] bg-[#101018] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)]">
                  <div className="border-b border-white/[0.07] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-medium text-ink">Pilih AI Assistant</p>
                      <button
                        type="button"
                        onClick={() => setPickerOpen(false)}
                        className="flex size-6 items-center justify-center rounded-md text-faint hover:bg-white/[0.05] hover:text-muted"
                        aria-label="Tutup pemilih mode"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                    <div className="mt-2 flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5">
                      <Search className="size-3.5 shrink-0 text-faint" />
                      <input
                        value={modeQuery}
                        onChange={(event) => setModeQuery(event.target.value)}
                        placeholder="Cari mode..."
                        className="min-w-0 flex-1 bg-transparent text-[11px] text-ink outline-none placeholder:text-faint"
                        aria-label="Cari mode AI"
                      />
                    </div>
                  </div>

                  <div className="max-h-[22rem] overflow-y-auto p-2">
                    {groupedModes.length === 0 ? (
                      <p className="px-2 py-6 text-center text-[11px] text-faint">Mode tidak ditemukan.</p>
                    ) : (
                      groupedModes.map((group) => (
                        <div key={group.category} className="mb-2 last:mb-0">
                          <p className="px-2 py-1.5 text-[9px] font-medium tracking-[0.14em] text-faint uppercase">
                            {group.category}
                          </p>
                          <div className="space-y-0.5">
                            {group.items.map((item) => {
                              const Icon = modeIcons[item.id];
                              const active = item.id === mode;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => selectMode(item.id)}
                                  className={cn(
                                    "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                                    active ? "bg-violet/10 text-ink" : "hover:bg-white/[0.04] text-muted",
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border",
                                      active
                                        ? "border-violet/30 bg-violet/15 text-violet-soft"
                                        : "border-white/[0.07] bg-white/[0.03] text-faint",
                                    )}
                                  >
                                    <Icon className="size-3.5" />
                                  </span>
                                  <span className="min-w-0 flex-1">
                                    <span className="flex items-center gap-2">
                                      <span className={cn("block truncate text-[11px] font-medium", active ? "text-ink" : "text-muted")}>
                                        {item.label}
                                      </span>
                                      {active ? <Check className="size-3 shrink-0 text-violet-soft" /> : null}
                                    </span>
                                    <span className="mt-0.5 block text-[10px] leading-relaxed text-faint">
                                      {item.hint}
                                    </span>
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="border-t border-white/[0.07] px-3 py-2">
                    <p className="text-[9.5px] leading-relaxed text-faint">
                      Mengganti mode akan memulai percakapan baru agar konteks tidak tercampur.
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => startNewChat(mode)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.09] bg-white/[0.03] px-3 text-[11px] font-medium text-muted transition-colors hover:border-white/[0.14] hover:text-ink"
            >
              <Plus className="size-3.5" />
              <span className="hidden sm:inline">Chat baru</span>
            </button>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[820px] px-3 py-5 sm:px-6 sm:py-7">
          <div className="space-y-6">
            {messages.map((message, index) =>
              message.role === "assistant" ? (
                <div key={message.id} className="group flex gap-2.5 sm:gap-3">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-violet to-blue text-[9px] font-bold text-white shadow-[0_2px_8px_-2px_rgba(139,92,246,0.8)]">
                    S
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[11px] font-medium text-ink">SakuMind</p>
                      <span className="text-[8.5px] text-faint">{activeMode.label}</span>
                    </div>

                    {message.content ? (
                      <div className="mt-2">
                        <MarkdownMessage content={message.content} />
                        {status === "streaming" && index === messages.length - 1 ? (
                          <span className="mt-2 inline-block h-4 w-1 animate-pulse rounded-sm bg-violet-soft/80 align-middle" />
                        ) : null}
                      </div>
                    ) : status === "waiting" && index === messages.length - 1 ? (
                      <div className="mt-2 flex items-center gap-1 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2.5">
                        {[0, 1, 2].map((dot) => (
                          <span
                            key={dot}
                            className="size-1 animate-bounce rounded-full bg-muted"
                            style={{ animationDelay: `${dot * 120}ms` }}
                          />
                        ))}
                      </div>
                    ) : null}

                    {message.content ? (
                      <div className="mt-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                        <button
                          type="button"
                          onClick={() => copyMessage(message)}
                          className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[9px] text-faint transition-colors hover:bg-white/[0.05] hover:text-muted"
                        >
                          {copiedId === message.id ? <Check className="size-3 text-emerald-300" /> : <Copy className="size-3" />}
                          {copiedId === message.id ? "Tersalin" : "Salin"}
                        </button>
                        {message.id === lastAssistantId && !busy ? (
                          <button
                            type="button"
                            onClick={regenerate}
                            className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[9px] text-faint transition-colors hover:bg-white/[0.05] hover:text-muted"
                          >
                            <RefreshCw className="size-3" />
                            Ulangi
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div key={message.id} className="flex justify-end">
                  <div className="flex max-w-[88%] items-start gap-2.5 sm:max-w-[78%]">
                    <div className="rounded-2xl rounded-tr-md border border-white/[0.08] bg-white/[0.055] px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-wrap text-ink/90">
                      {message.attachments && message.attachments.length > 0 ? (
                        <div className="mb-2 flex flex-wrap gap-2">
                          {message.attachments.map((att, i) => att.mimeType.startsWith("image/") ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img key={i} src={att.dataUrl} alt={att.name} className="h-20 w-20 rounded-lg border border-white/[0.08] object-cover" />
                          ) : (
                            <div key={i} className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-2 text-[10px] text-muted">{att.name}</div>
                          ))}
                        </div>
                      ) : null}
                      {message.content}
                    </div>
                    <Avatar name={user.name} size="sm" className="mt-0.5 hidden sm:inline-flex" />
                  </div>
                </div>
              ),
            )}
          </div>

          {showStarters ? (
            <div className="mt-7 pl-0 sm:pl-10">
              <p className="text-[9.5px] font-medium tracking-[0.1em] text-faint uppercase">Coba mulai dari sini</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[activeMode.starter, ...(
                  mode === "general"
                    ? ["Ringkas poin penting dari pesan ini dengan jelas.", "Apa cara terbaik menjelaskan ide saya ke klien?"]
                    : mode === "programmer"
                      ? ["Buatkan contoh API route Next.js sederhana.", "Jelaskan perbedaan async/await dan Promise."]
                      : ["Berikan contoh hasil yang bisa langsung saya pakai."]
                )].slice(0, 3).map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => send(suggestion)}
                    disabled={busy}
                    className="rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1.5 text-left text-[10.5px] text-muted transition-colors hover:border-violet/25 hover:bg-violet/[0.07] hover:text-violet-soft disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="h-2" />
        </div>
      </div>

      <div className="shrink-0 border-t border-white/[0.06] bg-surface/70 p-3 sm:p-4">
        <div className="mx-auto w-full max-w-[820px]">
          {error ? (
            <div
              role="alert"
              className="mb-2.5 flex items-start gap-2.5 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-[11.5px] leading-relaxed text-red-200"
            >
              <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-red-300" />
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={regenerate}
                disabled={busy}
                className="shrink-0 rounded-md border border-red-400/25 px-1.5 py-0.5 text-[10px] font-medium text-red-100 transition-colors hover:bg-red-400/10 disabled:opacity-50"
              >
                Coba lagi
              </button>
            </div>
          ) : null}

          <div className="rounded-2xl border border-white/[0.1] bg-white/[0.035] p-2 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_10px_30px_-20px_rgba(0,0,0,0.8)] transition-colors focus-within:border-violet/35">
            <AttachmentPreview attachments={pendingAttachments} onRemove={(i) => setPendingAttachments((cur) => cur.filter((_, idx) => idx !== i))} />
            <textarea
              ref={inputRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              placeholder={`Kirim pesan ke ${activeMode.label}...`}
              aria-label="Pesan untuk Alat AI"
              className="max-h-40 min-h-[42px] w-full resize-none bg-transparent px-2 py-2 text-[12.5px] leading-relaxed text-ink outline-none placeholder:text-faint"
            />
            <div className="flex items-center gap-2 px-1">
              <AttachmentButton
                disabled={busy}
                onFiles={(files) => {
                  void pickAttachments(files, pendingAttachments.length)
                    .then((next) => setPendingAttachments((cur) => [...cur, ...next].slice(0, 4)))
                    .catch((e) => setError(e instanceof Error ? e.message : "Gagal menambahkan file."));
                }}
              />
              <span className="ml-1 hidden text-[9px] text-faint sm:block">Enter untuk kirim · Shift+Enter untuk baris baru</span>
              {busy ? (
                <button
                  type="button"
                  onClick={stop}
                  className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.06] px-2.5 text-[10.5px] font-medium text-ink transition-colors hover:bg-white/[0.1]"
                  aria-label="Hentikan jawaban"
                >
                  <Square className="size-3 fill-current" />
                  Stop
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => send(input)}
                  disabled={(!input.trim() && pendingAttachments.length === 0) || busy}
                  className="ml-auto flex size-8 items-center justify-center rounded-lg bg-linear-to-b from-violet-500 to-violet-700 text-white shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset] transition-all hover:from-violet-400 hover:to-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Kirim pesan"
                >
                  <ArrowUp className="size-4" />
                </button>
              )}
            </div>
          </div>
          <p className="mt-2 text-center text-[9px] text-faint/80">
            SakuMind AI dapat membuat kesalahan. Periksa informasi penting, terutama kode, data, dan fakta.
          </p>
        </div>
      </div>
    </div>
  );
}

