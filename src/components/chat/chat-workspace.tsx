"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  Image as ImageIcon,
  MessageSquarePlus,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { useAuthUser } from "@/components/auth/auth-user-provider";
import { useCredits } from "@/components/credits/credit-provider";
import { type ChatAttachment, type ChatMessage } from "@/lib/data/content";
import { tools } from "@/lib/data/tools";
import { chatModels, DEFAULT_MODEL_ID, type ChatModelId } from "@/lib/ai/models";
import { ChatRequestError, streamChat } from "@/lib/ai/stream-client";
import { MarkdownMessage } from "@/components/chat/markdown-message";
import { cn } from "@/lib/utils";

const GREETING =
  "Halo. Saya SakuMind, asisten AI Anda. Saya bisa membantu menulis, belajar, dan menyelesaikan tugas sehari-hari. Mau mulai dari apa?";
const DEFAULT_TITLE = "Percakapan baru";
const nowMs = () => Date.now();

type Conversation = {
  id: string;
  title: string;
  messages: ChatMessage[];
};

type RemoteConversation = { id: string; title: string; updated_at: string; kind: "chat" | "tool" };

type ChatStatus = "idle" | "waiting" | "streaming";

function createConversation(id: string): Conversation {
  return {
    id,
    title: DEFAULT_TITLE,
    messages: [{ id: `${id}-greeting`, role: "assistant", content: GREETING }],
  };
}

function deriveTitle(text: string) {
  const single = text.replace(/\s+/g, " ").trim();
  if (single.length <= 42) return single;
  return `${single.slice(0, 42).trim()}â€¦`;
}

let messageSequence = 0;
function nextMessageId(prefix: string) {
  messageSequence += 1;
  return `${prefix}-${messageSequence}`;
}

function approximateTokens(messages: ChatMessage[]) {
  const chars = messages.reduce((total, message) => total + message.content.length, 0);
  return Math.round(chars / 4);
}

export function ChatWorkspace() {
  const { user } = useAuthUser();
  const { credits, refresh: refreshCredits, setBalance } = useCredits();
  const [conversations, setConversations] = useState<Conversation[]>(() => [
    createConversation("conversation-initial"),
  ]);
  const [activeId, setActiveId] = useState("conversation-initial");
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [model, setModel] = useState<ChatModelId>(DEFAULT_MODEL_ID);
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [composerMode, setComposerMode] = useState<"chat" | "image">("chat");
  const searchParams = useSearchParams();
  const [conversationId, setConversationId] = useState<string | null>(searchParams.get("c"));
  const conversationIdRef = useRef<string | null>(searchParams.get("c"));
  const [remoteConversations, setRemoteConversations] = useState<RemoteConversation[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pendingRef = useRef<{ conversationId: string; assistantId: string } | null>(null);

  const MAX_ATTACHMENTS = 5;
  const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
  const MAX_DOC_BYTES = 4 * 1024 * 1024; // ~5.3MB as base64; keeps JSON body under common serverless limits
  const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
  const ALLOWED_DOC_MIME = new Set([
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/vnd.ms-powerpoint",
    "text/plain",
    "text/csv",
    "application/csv",
    "text/markdown",
    "text/x-markdown",
    "application/json",
  ]);
  const ALLOWED_DOC_EXT = new Set([".pdf", ".docx", ".doc", ".xlsx", ".xls", ".pptx", ".ppt", ".txt", ".csv", ".md", ".json"]);

  async function loadRemoteConversations() {
    try {
      const res = await fetch("/api/conversations?kind=chat", { cache: "no-store" });
      const payload = await res.json().catch(() => null) as { conversations?: RemoteConversation[] } | null;
      if (res.ok && payload?.conversations) setRemoteConversations(payload.conversations);
    } catch (e) {
      console.error("[history] load conversations failed", e);
    } finally {
      setLoadingHistory(false);
    }
  }
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch("/api/conversations?kind=chat", { cache: "no-store" });
        const payload = await res.json().catch(() => null) as { conversations?: RemoteConversation[] } | null;
        if (active && res.ok && payload?.conversations) setRemoteConversations(payload.conversations);
      } catch (e) {
        console.error("[history] load conversations failed", e);
      } finally {
        if (active) setLoadingHistory(false);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const c = searchParams.get("c");
    if (!c) return;
    let activeReq = true;
    void (async () => {
      try {
        const res = await fetch(`/api/conversations/${c}`, { cache: "no-store" });
        const payload = await res.json().catch(() => null) as { conversation?: { id: string; title: string }; messages?: Array<{ id: string; role: "user"|"assistant"; content: string; metadata?: Record<string, unknown> }> } | null;
        if (!activeReq || !res.ok || !payload?.conversation) return;
        const msgs: ChatMessage[] = (payload.messages ?? []).map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          kind: typeof m.metadata?.imageUrl === "string" ? "image" : "text",
          imageUrl: typeof m.metadata?.imageUrl === "string" ? m.metadata.imageUrl : undefined,
        }));
        setConversations([{ id: payload.conversation.id, title: payload.conversation.title, messages: msgs.length ? msgs : [{ id: nextMessageId("greeting"), role: "assistant", content: GREETING }] }]);
        setActiveId(payload.conversation.id);
        setConversationId(payload.conversation.id);
        conversationIdRef.current = payload.conversation.id;
      } catch {}
    })();
    return () => { activeReq = false; };
  }, [searchParams]);

  const active = conversations.find((item) => item.id === activeId) ?? conversations[0];
  const messages = active.messages;
  const busy = status !== "idle";

  const lastAssistantId = (() => {
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      if (messages[index].role === "assistant") return messages[index].id;
    }
    return null;
  })();

  const approxTokens = approximateTokens(messages);
  const contextPercent = Math.min(100, (approxTokens / 128000) * 100);
  const contextLabel =
    contextPercent > 0 && contextPercent < 0.1
      ? "<0,1%"
      : `${contextPercent.toFixed(1).replace(".", ",")}%`;
  const modelLabel = chatModels.find((item) => item.id === model)?.label ?? "Saku-1";

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollTop = container.scrollHeight;
  }, [messages, status]);

  function updateConversation(id: string, updater: (conversation: Conversation) => Conversation) {
    setConversations((current) =>
      current.map((conversation) => (conversation.id === id ? updater(conversation) : conversation)),
    );
  }

  function appendDelta(conversationId: string, assistantId: string, text: string) {
    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      messages: conversation.messages.map((message) =>
        message.id === assistantId ? { ...message, content: message.content + text } : message,
      ),
    }));
  }

  function removeEmptyAssistant(conversationId: string, assistantId: string) {
    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      messages: conversation.messages.filter(
        (message) => !(message.id === assistantId && message.content.trim() === ""),
      ),
    }));
  }

  function abortStream() {
    const pending = pendingRef.current;
    pendingRef.current = null;
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("idle");
    if (pending) removeEmptyAssistant(pending.conversationId, pending.assistantId);
  }

  async function run(
    localConversationId: string,
    history: ChatMessage[],
    assistantId: string,
    attachments?: ChatAttachment[],
    persist?: { convId: string | null; userText: string; attachments?: ChatAttachment[] },
  ) {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    pendingRef.current = { conversationId: localConversationId, assistantId };
    setError(null);
    setStatus("waiting");
    let finalText = "";
    const startedAt = nowMs();
    console.info("[chat] send start", { conversationId: persist?.convId ?? null, model, history: history.length, attachments: attachments?.length ?? 0 });

    try {
      await streamChat({
        messages: history.map(({ role, content }) => ({ role, content })),
        model,
        attachments: attachments?.map((a) => ({ dataUrl: a.dataUrl, mimeType: a.mimeType, name: a.name })),
        signal: controller.signal,
        onDelta: (text) => {
          if (finalText.length === 0) {
            console.info("[chat] first delta", { ms: nowMs() - startedAt });
          }
          finalText += text;
          setStatus((current) => (current === "waiting" ? "streaming" : current));
          appendDelta(localConversationId, assistantId, text);
        },
        onCredits: (next) => {
          setBalance(next.balance);
        },
      });
      console.info("[chat] send done", { ms: nowMs() - startedAt, chars: finalText.length });
      void refreshCredits();
      setStatus("idle");
      if (persist?.convId && finalText.trim()) {
        await persistMessage(persist.convId, "assistant", finalText, { model });
        void loadRemoteConversations();
      }
    } catch (caught) {
      if (controller.signal.aborted) {
        console.info("[chat] send aborted", { ms: nowMs() - startedAt, chars: finalText.length });
        if (persist?.convId && finalText.trim()) {
          await persistMessage(persist.convId, "assistant", finalText, { model, stopped: true });
          void loadRemoteConversations();
        }
        setStatus("idle");
        return;
      }
      const message = caught instanceof ChatRequestError
        ? caught.message
        : "Terjadi kesalahan saat menghubungi AI. Coba lagi.";
      console.error("[chat] send failed", { ms: nowMs() - startedAt, code: caught instanceof ChatRequestError ? caught.code : "unknown", message });
      setError(message);
      void refreshCredits();
      setStatus("idle");
      removeEmptyAssistant(localConversationId, assistantId);
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      if (pendingRef.current?.assistantId === assistantId) pendingRef.current = null;
    }
  }

  function extOf(name: string) {
    const m = name.toLowerCase().match(/\.[a-z0-9]+$/);
    return m?.[0] ?? "";
  }

  async function readFileAsAttachment(file: File): Promise<ChatAttachment> {
    const mimeType = file.type.toLowerCase();
    const ext = extOf(file.name);
    const isImage = ALLOWED_IMAGE_MIME.has(mimeType) || [".jpg", ".jpeg", ".png", ".webp"].includes(ext);
    const isDoc = ALLOWED_DOC_MIME.has(mimeType) || ALLOWED_DOC_EXT.has(ext);

    if (!isImage && !isDoc) {
      throw new Error("Format file tidak didukung. Gunakan gambar, PDF, DOCX, XLSX/XLS, PPTX, TXT, CSV, MD, atau JSON.");
    }
    if (ext === ".doc" || ext === ".ppt") {
      throw new Error(`Format ${ext} (format lama) belum didukung untuk ekstraksi otomatis. Simpan sebagai ${ext === ".doc" ? ".docx/PDF" : ".pptx/PDF"} lalu unggah ulang.`);
    }
    if (isImage && file.size > MAX_IMAGE_BYTES) {
      throw new Error(`Ukuran ${file.name} terlalu besar (maks 4MB).`);
    }
    if (isDoc && file.size > MAX_DOC_BYTES) {
      throw new Error(`Ukuran ${file.name} terlalu besar (maks 4MB).`);
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ""));
      reader.onerror = () => reject(new Error("Gagal membaca file."));
      reader.readAsDataURL(file);
    });
    if (!dataUrl.startsWith("data:")) {
      throw new Error("File tidak valid.");
    }
    const normalizedMime = mimeType || (ext === ".pdf" ? "application/pdf" : ext === ".docx" ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : ext === ".csv" ? "text/csv" : ext === ".txt" ? "text/plain" : "application/octet-stream");
    return { name: file.name || "file", mimeType: normalizedMime, dataUrl };
  }

  async function addFiles(files: FileList | File[]) {
    const list = Array.from(files);
    if (list.length === 0) return;
    const remaining = MAX_ATTACHMENTS - pendingAttachments.length;
    if (remaining <= 0) {
      setError(`Maksimal ${MAX_ATTACHMENTS} lampiran per pesan.`);
      return;
    }
    try {
      const selected = list.slice(0, remaining);
      const loaded = await Promise.all(selected.map(readFileAsAttachment));
      setPendingAttachments((current) => [...current, ...loaded].slice(0, MAX_ATTACHMENTS));
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal menambahkan gambar.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function removeAttachment(index: number) {
    setPendingAttachments((current) => current.filter((_, i) => i !== index));
  }

  async function ensureConversationId(titleSeed: string) {
    const existing = conversationIdRef.current ?? conversationId;
    if (existing) return existing;
    const startedAt = nowMs();
    try {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: titleSeed.slice(0, 80) || "Percakapan baru", kind: "chat", model }),
        signal: AbortSignal.timeout(10000),
      });
      const payload = await res.json().catch(() => null) as { conversation?: { id: string }; error?: { message?: string } } | null;
      const id = payload?.conversation?.id;
      if (res.ok && id) {
        conversationIdRef.current = id;
        setConversationId(id);
        window.history.replaceState(null, "", `/chat?c=${id}`);
        void loadRemoteConversations();
        console.info("[chat] conversation created", { id, ms: nowMs() - startedAt });
        return id;
      }
      console.error("[history] create conversation failed", { status: res.status, message: payload?.error?.message, ms: nowMs() - startedAt });
    } catch (e) {
      console.error("[history] create conversation error", { error: e instanceof Error ? e.message : String(e), ms: nowMs() - startedAt });
    }
    return null;
  }

  async function persistMessage(convId: string, role: "user" | "assistant", content: string, metadata?: Record<string, unknown>) {
    try {
      const res = await fetch(`/api/conversations/${convId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, content, metadata }),
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => null) as { error?: { message?: string } } | null;
        console.error("[history] save message failed", { status: res.status, message: payload?.error?.message, role });
      }
    } catch (e) {
      console.error("[history] save message error", { role, error: e instanceof Error ? e.message : String(e) });
    }
  }


  async function sendImage(prompt: string) {
    const value = prompt.trim();
    if (!value || busy || !active) return;
    const imageCost = 50;
    if (credits && credits.balance < imageCost) {
      setError(`Kredit Anda tidak cukup untuk membuat gambar. Dibutuhkan ${imageCost} kredit, saldo Anda ${credits.balance} kredit.`);
      return;
    }

    const localId = active.id;
    const userMessage: ChatMessage = {
      id: nextMessageId("user"),
      role: "user",
      content: value,
      kind: "image",
      imagePrompt: value,
    };
    const assistantId = nextMessageId("assistant");
    const nextTitle = active.title === DEFAULT_TITLE ? deriveTitle(value) : active.title;

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === localId
          ? {
              ...conversation,
              title: nextTitle,
              messages: [
                ...conversation.messages,
                userMessage,
                { id: assistantId, role: "assistant", content: "Sedang membuat gambar..." },
              ],
            }
          : conversation,
      ),
    );
    setInput("");
    setError(null);
    setStatus("waiting");

    const convId = await ensureConversationId(nextTitle);
    if (convId) await persistMessage(convId, "user", value, { kind: "image_prompt" });

    try {
      const response = await fetch("/api/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: value, size: "1024x1024" }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { image?: { url?: string | null; b64_json?: string | null; revised_prompt?: string | null }; credits?: { balance: number }; error?: { message?: string } }
        | null;

      if (!response.ok || !payload?.image) {
        throw new Error(payload?.error?.message || "Gagal membuat gambar.");
      }

      const imageUrl = payload.image.url || (payload.image.b64_json ? `data:image/png;base64,${payload.image.b64_json}` : "");
      if (!imageUrl) throw new Error("Provider tidak mengembalikan gambar.");

      updateConversation(localId, (conversation) => ({
        ...conversation,
        messages: conversation.messages.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content: payload.image?.revised_prompt
                  ? `Gambar berhasil dibuat.\n\nPrompt: ${payload.image.revised_prompt}`
                  : "Gambar berhasil dibuat.",
                imageUrl,
                kind: "image",
              }
            : message,
        ),
      }));

      if (convId) {
        await persistMessage(convId, "assistant", payload.image?.revised_prompt ? `Gambar berhasil dibuat.\n\nPrompt: ${payload.image.revised_prompt}` : "Gambar berhasil dibuat.", { kind: "image_result" });
      }

      if (typeof payload.credits?.balance === "number") {
        setBalance(payload.credits.balance);
      }
      void refreshCredits();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal membuat gambar.");
      removeEmptyAssistant(localId, assistantId);
      void refreshCredits();
    } finally {
      setStatus("idle");
    }
  }

  function send(text: string) {
    const value = text.trim();
    const hasAttachments = pendingAttachments.length > 0;
    if ((!value && !hasAttachments) || busy || !active) return;
    if (credits && credits.balance < 1) {
      setError("Kredit Anda habis. Tingkatkan paket atau tunggu reset otomatis 24 jam.");
      return;
    }

    if (composerMode === "image") {
      void sendImage(value);
      return;
    }

    const localId = active.id;
    const attachments = hasAttachments ? [...pendingAttachments] : undefined;
    const userMessage: ChatMessage = {
      id: nextMessageId("user"),
      role: "user",
      content: value || (hasAttachments ? "Tolong analisis lampiran ini." : ""),
      attachments,
    };
    const assistantId = nextMessageId("assistant");
    const history = [...active.messages, userMessage];
    const nextTitle = active.title === DEFAULT_TITLE ? deriveTitle(value || attachments?.[0]?.name || "Analisis lampiran") : active.title;

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === localId
          ? {
              ...conversation,
              title: nextTitle,
              messages: [
                ...history,
                { id: assistantId, role: "assistant", content: "" },
              ],
            }
          : conversation,
      ),
    );
    setInput("");
    setPendingAttachments([]);
    setStatus("waiting");
    setError(null);
    pendingRef.current = { conversationId: localId, assistantId };
    void (async () => {
      try {
        const convId = await ensureConversationId(nextTitle);
        if (!pendingRef.current || pendingRef.current.assistantId !== assistantId) return;
        if (convId) {
          void persistMessage(convId, "user", userMessage.content, {
            attachments: attachments?.map((a) => ({ name: a.name, mimeType: a.mimeType, kind: a.mimeType.startsWith("image/") ? "image" : "document" })),
          });
        }
        await run(localId, history, assistantId, attachments, { convId, userText: userMessage.content, attachments });
      } catch (caught) {
        if (pendingRef.current?.assistantId !== assistantId) return;
        setError(caught instanceof Error ? caught.message : "Terjadi kesalahan. Coba lagi.");
        setStatus("idle");
        removeEmptyAssistant(localId, assistantId);
        pendingRef.current = null;
      }
    })();
  }

  function stop() {
    abortStream();
  }

  function regenerate() {
    if (busy || !active) return;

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

    updateConversation(active.id, (conversation) => ({
      ...conversation,
      messages: [...history, { id: assistantId, role: "assistant", content: "" }],
    }));
    void run(active.id, history, assistantId, undefined, { convId: conversationIdRef.current ?? conversationId, userText: history[lastUserIndex].content });
  }

  function startNewChat() {
    setMobileListOpen(false);
    abortStream();
    const fresh = createConversation(nextMessageId("conversation"));
    setConversations((current) => [fresh, ...current]);
    setActiveId(fresh.id);
    setConversationId(null);
    conversationIdRef.current = null;
    setInput("");
    setPendingAttachments([]);
    setError(null);
    window.history.replaceState(null, "", "/chat");
    inputRef.current?.focus();
  }

  async function selectConversation(id: string) {
    setMobileListOpen(false);
    if (id === conversationIdRef.current && id === active.id) return;
    abortStream();
    setInput("");
    setError(null);
    try {
      const res = await fetch(`/api/conversations/${id}`, { cache: "no-store" });
      const payload = await res.json().catch(() => null) as { conversation?: { id: string; title: string }; messages?: Array<{ id: string; role: "user"|"assistant"; content: string; metadata?: Record<string, unknown> }> } | null;
      if (!res.ok || !payload?.conversation) return;
      const msgs: ChatMessage[] = (payload.messages ?? []).map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        kind: typeof m.metadata?.imageUrl === "string" ? "image" : "text",
        imageUrl: typeof m.metadata?.imageUrl === "string" ? m.metadata.imageUrl : undefined,
      }));
      const conv: Conversation = { id: payload.conversation.id, title: payload.conversation.title, messages: msgs.length ? msgs : [{ id: nextMessageId("greeting"), role: "assistant", content: GREETING }] };
      setConversations((cur) => {
        const exists = cur.find((c) => c.id === conv.id);
        if (exists) return cur.map((c) => c.id === conv.id ? conv : c);
        return [conv, ...cur];
      });
      setActiveId(conv.id);
      setConversationId(conv.id);
      conversationIdRef.current = conv.id;
      window.history.replaceState(null, "", `/chat?c=${conv.id}`);
    } catch (e) {
      console.error("[history] open conversation failed", e);
    }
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

  const filteredConversations = remoteConversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const statusLabel =
    status === "waiting"
      ? "menyiapkan jawaban"
      : status === "streaming"
        ? "menulis jawaban"
        : "siap membantu";

  return (
    <div className="grid h-full min-h-0 gap-3 xl:grid-cols-[236px_minmax(0,1fr)] 2xl:grid-cols-[236px_minmax(0,1fr)_292px]">
      {mobileListOpen ? <div className="fixed inset-0 z-50 bg-black/55 xl:hidden" onClick={() => setMobileListOpen(false)} /> : null}
      <aside className={cn("min-h-0 flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-surface xl:flex", mobileListOpen ? "fixed inset-y-4 left-4 z-50 flex w-[min(320px,calc(100vw-2rem))] shadow-2xl" : "hidden")}>
        <div className="space-y-2.5 border-b border-white/[0.06] p-3">
          <button
            type="button"
            onClick={startNewChat}
            className="flex h-9 w-full items-center gap-2 rounded-xl bg-linear-to-b from-violet-500 to-violet-700 px-3 text-[12px] font-medium text-white shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset,0_8px_20px_-12px_rgba(139,92,246,0.9)] transition-all hover:from-violet-400 hover:to-violet-600"
          >
            <Plus className="size-3.5" />
            Chat baru
          </button>
          <div className="flex h-8 items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 text-[10.5px] text-faint">
            <Search className="size-3" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari percakapan"
              className="min-w-0 flex-1 bg-transparent text-[10.5px] text-ink outline-none placeholder:text-faint"
              aria-label="Cari percakapan"
            />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          <p className="px-2 py-1.5 text-[9px] font-medium tracking-[0.13em] text-faint uppercase">
            Percakapan
          </p>
          <div className="space-y-0.5">
            {loadingHistory && filteredConversations.length === 0 ? (
              <p className="px-2.5 py-6 text-center text-[10px] text-faint">Memuat riwayat...</p>
            ) : null}
            {filteredConversations.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => void selectConversation(conversation.id)}
                className={cn(
                  "flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors",
                  conversation.id === conversationId
                    ? "bg-white/[0.06]"
                    : "hover:bg-white/[0.035]",
                )}
              >
                <MessageSquarePlus
                  className={cn(
                    "mt-0.5 size-3 shrink-0",
                    conversation.id === conversationId ? "text-violet-soft" : "text-faint",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-[10.5px] font-medium",
                      conversation.id === conversationId ? "text-ink" : "text-muted",
                    )}
                  >
                    {conversation.title}
                  </span>
                  <span className="mt-0.5 block text-[8.5px] text-faint">
                    {new Date(conversation.updated_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                  </span>
                </span>
              </button>
            ))}
            {!loadingHistory && filteredConversations.length === 0 ? (
              <p className="px-2.5 py-6 text-center text-[10px] text-faint">
                Belum ada percakapan tersimpan.
              </p>
            ) : null}
          </div>
        </div>

        <div className="border-t border-white/[0.06] p-3">
          <p className="px-2 py-1.5 text-[10px] text-faint">
            Percakapan disimpan otomatis di akun Anda.
          </p>
        </div>
      </aside>

      <section className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-surface/50 shadow-[0_24px_80px_-40px_rgba(0,0,0,0.9)]">
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-white/[0.06] px-3 sm:px-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-violet to-blue shadow-[0_2px_10px_-2px_rgba(139,92,246,0.7)]">
            <Sparkles className="size-3.5 text-white" />
          </span>
          <div className="min-w-0">
            <button type="button" onClick={() => setMobileListOpen(true)} className="mr-1 inline-flex size-8 items-center justify-center rounded-lg border border-white/[0.08] text-muted xl:hidden" aria-label="Riwayat percakapan">
              <MessageSquarePlus className="size-4" />
            </button>
            <p className="truncate text-[12.5px] font-medium text-ink">{active.title}</p>
            <p className="flex items-center gap-1.5 text-[9.5px] text-faint">
              <span
                className={cn(
                  "size-1 rounded-full",
                  busy ? "bg-amber-400" : "bg-emerald-400",
                )}
              />
              SakuMind Â· {statusLabel}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            <div className="relative">
              <select
                value={model}
                onChange={(event) => setModel(event.target.value as ChatModelId)}
                disabled={busy}
                aria-label="Pilih model"
                className="h-8 appearance-none rounded-lg border border-white/[0.09] bg-white/[0.04] pr-7 pl-2.5 text-[10px] font-medium text-muted outline-none transition-colors hover:text-ink focus:border-violet/40 disabled:opacity-60"
              >
                {chatModels.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-faint" />
            </div>
          </div>
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[760px] px-3 py-5 sm:px-6 sm:py-7">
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
                        <span className="text-[8.5px] text-faint">asisten AI</span>
                      </div>

                      {message.content ? (
                        <div className="mt-1.5">
                          <MarkdownMessage content={message.content} className="text-[12.5px] sm:text-[13px]" />
                          {message.imageUrl ? (
                            <div className="mt-3 overflow-hidden rounded-xl border border-white/[0.08] bg-black/20">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={message.imageUrl}
                                alt={message.imagePrompt || "Gambar yang dihasilkan AI"}
                                className="max-h-[480px] w-full object-contain"
                                loading="lazy"
                              />
                            </div>
                          ) : null}
                          {status === "streaming" && index === messages.length - 1 ? (
                            <span className="mt-2 inline-block h-4 w-1 animate-pulse rounded-sm bg-violet-soft/80 align-middle" />
                          ) : null}
                        </div>
                      ) : status === "waiting" && index === messages.length - 1 ? (
                        <div className="mt-1.5 flex items-center gap-1 rounded-xl border border-white/[0.06] bg-white/[0.025] px-3 py-2.5">
                          {[0, 1, 2].map((dot) => (
                            <span
                              key={dot}
                              className="size-1 animate-bounce rounded-full bg-muted"
                              style={{ animationDelay: `${dot * 120}ms` }}
                            />
                          ))}
                          <span className="ml-2 text-[10px] text-faint">
                            {composerMode === "image" ? "Membuat gambar..." : "Menyiapkan jawaban..."}
                          </span>
                        </div>
                      ) : null}

                      {message.content ? (
                        <div className="mt-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={() => copyMessage(message)}
                            className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[9px] text-faint transition-colors hover:bg-white/[0.05] hover:text-muted"
                          >
                            {copiedId === message.id ? (
                              <Check className="size-3 text-emerald-300" />
                            ) : (
                              <Copy className="size-3" />
                            )}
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
                    <div className="flex max-w-[88%] items-start gap-2.5 sm:max-w-[76%]">
                      <div className="rounded-2xl rounded-tr-md border border-white/[0.08] bg-white/[0.055] px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-line text-ink/90">
                        {message.attachments && message.attachments.length > 0 ? (
                          <div className="mb-2 flex flex-wrap gap-2">
                            {message.attachments.map((att, i) => {
                              const isImage = att.mimeType.startsWith("image/");
                              return isImage ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  key={`${message.id}-att-${i}`}
                                  src={att.dataUrl}
                                  alt={att.name}
                                  className="h-20 w-20 rounded-lg border border-white/[0.08] object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <div key={`${message.id}-att-${i}`} className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-2 text-[10px] text-muted">
                                  <span className="font-medium text-ink/90">{att.name}</span>
                                </div>
                              );
                            })}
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

            <div className="h-1" />
          </div>
        </div>

        <div className="shrink-0 border-t border-white/[0.06] bg-surface/70 p-3 sm:p-4">
          <div className="mx-auto w-full max-w-[760px]">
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

            <div
              className={cn(
                "rounded-2xl border bg-white/[0.035] p-2 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_10px_30px_-20px_rgba(0,0,0,0.8)] transition-colors focus-within:border-violet/35",
                isDragging ? "border-violet/45 bg-violet/[0.06]" : "border-white/[0.1]",
              )}
              onDragEnter={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={(e) => { e.preventDefault(); if (e.currentTarget === e.target) setIsDragging(false); }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files?.length) void addFiles(e.dataTransfer.files);
              }}
            >
              {pendingAttachments.length > 0 ? (
                <div className="mb-2 flex flex-wrap gap-2 px-1 pt-1">
                  {pendingAttachments.map((att, i) => {
                    const isImage = att.mimeType.startsWith("image/");
                    return (
                      <div key={`${att.name}-${i}`} className="group relative">
                        {isImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={att.dataUrl} alt={att.name} className="h-16 w-16 rounded-lg border border-white/[0.1] object-cover" />
                        ) : (
                          <div className="flex h-16 min-w-[120px] max-w-[180px] items-center rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 pr-6">
                            <span className="min-w-0">
                              <span className="block truncate text-[10px] text-muted">{att.name}</span>
                              <span className="mt-0.5 block text-[8px] uppercase tracking-wide text-faint">{att.name.split(".").pop() || "file"} • siap</span>
                            </span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => removeAttachment(i)}
                          className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-[#1a1a22] border border-white/10 text-muted hover:text-ink"
                          aria-label={`Hapus ${att.name}`}
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : null}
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
                placeholder={composerMode === "image" ? "Jelaskan gambar yang ingin dibuat..." : pendingAttachments.length > 0 ? "Tambahkan pertanyaan tentang gambar (opsional)..." : "Tanya SakuMind apa saja..."}
                aria-label={composerMode === "image" ? "Deskripsi gambar" : "Pesan untuk SakuMind"}
                className="max-h-32 min-h-[38px] w-full resize-none bg-transparent px-2 py-2 text-[12.5px] leading-relaxed text-ink outline-none placeholder:text-faint"
              />
              <div className="flex items-center gap-1 px-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.md,.json,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain,text/csv,text/markdown,application/json"
                  multiple
                  className="hidden"
                  onChange={(e) => { if (e.target.files) void addFiles(e.target.files); }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={busy || composerMode === "image"}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2.5 text-[10px] font-medium text-faint transition-colors hover:text-muted disabled:opacity-50"
                  aria-label="Upload file"
                  title="Upload gambar atau dokumen"
                >
                  <Paperclip className="size-3.5" />
                  Upload
                </button>
                <button
                  type="button"
                  onClick={() => setComposerMode((m) => (m === "image" ? "chat" : "image"))}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[10px] font-medium transition-colors",
                    composerMode === "image"
                      ? "border-violet/30 bg-violet/10 text-violet-soft"
                      : "border-white/[0.08] bg-white/[0.02] text-faint hover:text-muted",
                  )}
                  aria-pressed={composerMode === "image"}
                  aria-label="Mode buat gambar"
                  title="Buat gambar (memakai kredit)"
                >
                  <ImageIcon className="size-3.5" />
                  Gambar
                </button>
                <span className="ml-1 hidden text-[9px] text-faint sm:block">
                  {composerMode === "image" ? "Mode gambar aktif • 50 kredit / gambar" : "Enter untuk kirim • Shift+Enter untuk baris baru"}
                </span>
                {busy ? (
                  <button
                    type="button"
                    onClick={stop}
                    className="ml-auto flex size-8 items-center justify-center rounded-lg border border-white/[0.12] bg-white/[0.06] text-ink transition-colors hover:bg-white/[0.1]"
                    aria-label="Hentikan jawaban"
                  >
                    <Square className="size-3.5 fill-current" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => send(input)}
                    disabled={!input.trim() && pendingAttachments.length === 0}
                    className="ml-auto flex size-8 items-center justify-center rounded-lg bg-linear-to-b from-violet-500 to-violet-700 text-white shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset] transition-all hover:from-violet-400 hover:to-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Kirim pesan"
                  >
                    <ArrowUp className="size-4" />
                  </button>
                )}
              </div>
            </div>
            <p className="mt-2 text-center text-[9px] text-faint/80">
              SakuMind AI dapat membuat kesalahan. Periksa informasi penting sebelum
              digunakan.
            </p>
          </div>
        </div>
      </section>

      <aside className="hidden min-h-0 flex-col gap-3 overflow-y-auto 2xl:flex">
        <div className="rounded-2xl border border-white/[0.07] bg-surface/60 p-4">
          <p className="text-[10px] font-medium tracking-[0.12em] text-faint uppercase">
            Tentang chat ini
          </p>
          <dl className="mt-3 space-y-2.5">
            {[
              { label: "Model", value: modelLabel },
              { label: "Pesan", value: String(messages.length) },
              { label: "Perkiraan", value: `~${approxTokens} token` },
              { label: "Kredit", value: credits ? `${new Intl.NumberFormat("id-ID").format(Math.max(0, credits.monthlyAllowance - credits.balance))} / ${new Intl.NumberFormat("id-ID").format(credits.monthlyAllowance)}` : "..." },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between text-[10.5px]">
                <dt className="text-faint">{row.label}</dt>
                <dd className="font-medium text-muted">{row.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 border-t border-white/[0.06] pt-3">
            <div className="flex items-center justify-between text-[9.5px]">
              <span className="text-faint">Jendela konteks</span>
              <span className="text-muted">{contextLabel}</span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-linear-to-r from-violet to-blue transition-[width]"
                style={{ width: `${Math.min(100, contextPercent)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-violet/15 bg-linear-to-br from-violet/[0.1] via-surface to-blue/[0.05] p-4">
          <div className="flex items-center gap-2">
            <Sparkles className="size-3.5 text-violet-soft" />
            <p className="text-[11px] font-medium text-ink">Coba alat yang fokus</p>
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-muted">
            Sebagian tugas lebih mudah dengan struktur. Buka alat, lalu bawa
            hasilnya kembali ke sini.
          </p>
          <div className="mt-3 space-y-1">
            {tools.slice(0, 3).map((tool) => (
              <Link
                key={tool.slug}
                href="/tools"
                className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.025] px-2.5 py-2 text-[10px] text-muted transition-colors hover:border-white/[0.12] hover:text-ink"
              >
                <tool.icon className="size-3 text-violet-soft" />
                {tool.name}
                <ArrowUp className="ml-auto size-2.5 rotate-45 text-faint" />
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-surface/60 p-4">
          <p className="text-[10px] font-medium tracking-[0.12em] text-faint uppercase">
            Pintasan
          </p>
          <div className="mt-3 space-y-2 text-[10px]">
            {[
              { keys: "Enter", action: "Kirim pesan" },
              { keys: "Shift + Enter", action: "Baris baru" },
            ].map((shortcut) => (
              <div key={shortcut.keys} className="flex items-center justify-between">
                <span className="text-faint">{shortcut.action}</span>
                <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[8.5px] text-muted">
                  {shortcut.keys}
                </kbd>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}



