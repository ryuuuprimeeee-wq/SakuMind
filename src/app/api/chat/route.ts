import { getChatModel, isChatModelId, isCodingMode } from "@/lib/ai/models";
import { getSystemPrompt, prepareHistory } from "@/lib/ai/prompt";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  CreditServiceError,
  finalizeCreditUsage,
  getOrCreateCreditAccount,
  refundCreditReservation,
  reserveCredits,
} from "@/lib/credits/server";
import { calculateChatCredits, estimateChatCredits } from "@/lib/credits/costs";
import { parseIncomingAttachments, type ParsedAttachment } from "@/lib/ai/attachments";

export const maxDuration = 60;

const UPSTREAM_TIMEOUT_MS = Number(process.env.NINEROUTER_TIMEOUT_MS ?? 25000);
const UPSTREAM_STREAM_IDLE_MS = Number(process.env.NINEROUTER_STREAM_IDLE_MS ?? 20000);

// Gentle per-user rate limit (server-side). Configurable.
const CHAT_RATE_LIMIT = {
  maxRequests: Number(process.env.CHAT_RATE_LIMIT_MAX ?? 40), // messages per window
  windowMs: Number(process.env.CHAT_RATE_LIMIT_WINDOW_MS ?? 5 * 60 * 1000), // 5 minutes
};
type RateBucket = { count: number; resetAt: number };
const rateBuckets = new Map<string, RateBucket>();

function checkRateLimit(userId: string): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const key = userId;
  const existing = rateBuckets.get(key);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + CHAT_RATE_LIMIT.windowMs });
    return { ok: true };
  }
  if (existing.count >= CHAT_RATE_LIMIT.maxRequests) {
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
  }
  existing.count += 1;
  return { ok: true };
}

type AiConfig = {
  baseUrl: string;
  apiKey: string;
  envModel: string | null;
  envFallbacks: string[];
  visionModel: string | null;
  visionFallbacks: string[];
};

type ErrorInfo = {
  status: number;
  code: string;
  message: string;
};

type UsageNumbers = {
  promptTokens: number | null;
  completionTokens: number | null;
  totalTokens: number | null;
};

type PreparedMessage = {
  role: "user" | "assistant" | "system";
  content:
    | string
    | Array<
        | { type: "text"; text: string }
        | { type: "image_url"; image_url: { url: string; detail: "auto" | "low" | "high" } }
      >;
};

function logAiEvent(event: string, data: Record<string, unknown>) {
  console.info(`[saku-ai] ${event}`, JSON.stringify(data));
}

function jsonError(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status });
}

function looksLikeHtml(value: string) {
  const trimmed = value.trimStart().toLowerCase();
  return trimmed.startsWith("<!doctype html") || trimmed.startsWith("<html") || trimmed.startsWith("<head") || trimmed.startsWith("<body");
}

function sanitizeProviderText(value: string, max = 240) {
  const compact = value.replace(/\s+/g, " ").trim();
  if (!compact) return "";
  if (looksLikeHtml(compact) || compact.includes("<!doctype html") || compact.includes("<html")) {
    return "Provider mengembalikan halaman HTML (bukan respons API).";
  }
  return compact.length > max ? `${compact.slice(0, max)}...` : compact;
}

function isRedirectedToUnexpectedHost(responseUrl: string, baseUrl: string) {
  try {
    const resHost = new URL(responseUrl).host;
    const baseHost = new URL(baseUrl).host;
    return resHost !== baseHost;
  } catch {
    return false;
  }
}

function readConfig(): AiConfig {
  const baseUrl = (process.env.NINEROUTER_API_URL ?? "http://localhost:20128/v1").replace(/\/+$/, "");
  const envModel = process.env.NINEROUTER_MODEL?.trim() || null;
  const envFallbacks = (process.env.NINEROUTER_FALLBACK_MODELS ?? "")
    .split(",")
    .map((model) => model.trim())
    .filter((model) => model.length > 0);
  const visionModel = process.env.NINEROUTER_VISION_MODEL?.trim() || null;
  const visionFallbacks = (process.env.NINEROUTER_VISION_FALLBACK_MODELS ?? "")
    .split(",")
    .map((model) => model.trim())
    .filter((model) => model.length > 0);
  return { baseUrl, apiKey: process.env.NINEROUTER_API_KEY?.trim() ?? "", envModel, envFallbacks, visionModel, visionFallbacks };
}

function candidateModels(requested: unknown, config: AiConfig, hasImages: boolean): string[] {
  const preset = getChatModel(requested);
  const list: string[] = [];
  if (hasImages) {
    if (config.visionModel) list.push(config.visionModel);
    list.push(...config.visionFallbacks);
    if (!config.visionModel && config.envModel) list.push(config.envModel);
  } else {
    list.push(...preset.upstream);
    if (!isChatModelId(requested) && config.envModel) list.unshift(config.envModel);
    list.push(...config.envFallbacks);
  }
  return Array.from(new Set(list.filter(Boolean)));
}

function mapUpstreamError(status: number, rawBody: string): Omit<ErrorInfo, "status"> {
  const body = rawBody.toLowerCase();
  if (status === 401 || status === 403) return { code: "unauthorized", message: "Kunci akses AI ditolak atau tidak valid. Periksa NINEROUTER_API_KEY di server." };
  if (status === 404) return { code: "model_missing", message: "Model AI tidak ditemukan di provider. Periksa konfigurasi model." };
  if (status === 402 || (body.includes("insufficient") && body.includes("credit"))) return { code: "provider_quota", message: "Saldo/kredit provider AI tidak mencukupi. Periksa billing provider." };
  if (status === 429 || body.includes("rate_limit") || body.includes("rate limit") || body.includes("too many requests") || body.includes("free usage limit") || body.includes("reached the limit")) return { code: "rate_limit", message: "Batas pemakaian provider AI tercapai (rate limit). Tunggu sebentar atau ganti model." };
  if (status === 408 || body.includes("timeout") || body.includes("timed out")) return { code: "timeout", message: "Permintaan ke AI timeout. Coba lagi atau kirim pesan yang lebih singkat." };
  if (status === 503 || status === 502 || body.includes("model is unavailable") || body.includes("no provider")) return { code: "provider_unavailable", message: "Provider/model AI sedang tidak tersedia. Coba lagi sebentar atau pilih model lain." };
  if (status === 400) {
    if (body.includes("image") || body.includes("vision") || body.includes("multimodal") || body.includes("unsupported")) return { code: "vision_unsupported", message: "Model yang dipilih belum mendukung input gambar. Set NINEROUTER_VISION_MODEL ke model vision yang tersedia." };
    return { code: "bad_request", message: "Permintaan ke model AI tidak valid. Coba ubah pesan, ukuran gambar, atau model." };
  }
  return { code: "upstream_error", message: "Layanan AI sedang bermasalah. Coba lagi sebentar." };
}

function readUsage(value: unknown): UsageNumbers | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const prompt = typeof record.prompt_tokens === "number" ? record.prompt_tokens : null;
  const completion = typeof record.completion_tokens === "number" ? record.completion_tokens : null;
  const total = typeof record.total_tokens === "number" ? record.total_tokens : null;
  if (prompt === null && completion === null && total === null) return null;
  return { promptTokens: prompt, completionTokens: completion, totalTokens: total };
}

function extractTextContent(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    let out = "";
    for (const part of value) {
      if (typeof part === "string") { out += part; continue; }
      if (!part || typeof part !== "object") continue;
      const rec = part as Record<string, unknown>;
      if (typeof rec.text === "string") out += rec.text;
      else if (typeof rec.content === "string") out += rec.content;
    }
    return out;
  }
  if (value && typeof value === "object") {
    const rec = value as Record<string, unknown>;
    if (typeof rec.text === "string") return rec.text;
  }
  return "";
}

function extractDeltaText(chunk: Record<string, unknown>): string {
  const choices = chunk.choices;
  if (!Array.isArray(choices) || choices.length === 0) return "";
  const choice = choices[0] as Record<string, unknown>;
  const delta = (choice.delta ?? choice.message ?? {}) as Record<string, unknown>;
  return extractTextContent(delta.content ?? delta.text);
}

function extractFinishReason(chunk: Record<string, unknown>): string | null {
  const choices = chunk.choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const choice = choices[0] as Record<string, unknown>;
  return typeof choice.finish_reason === "string" ? choice.finish_reason : null;
}

function extractChunkError(chunk: Record<string, unknown>): string | null {
  const err = chunk.error;
  if (!err || typeof err !== "object") return null;
  const rec = err as Record<string, unknown>;
  const msg = typeof rec.message === "string" ? rec.message : null;
  const code = typeof rec.code === "string" ? rec.code : null;
  const raw = msg || code || "provider_error";
  return sanitizeProviderText(raw);
}

function buildMessages(systemPrompt: string, history: Array<{ role: "user" | "assistant"; content: string }>, attachments: ParsedAttachment[]) {
  const images = attachments.filter((a) => a.kind === "image" && a.dataUrl);
  const docs = attachments.filter((a) => a.kind === "document" && a.text);
  const out: PreparedMessage[] = [];
  for (let i = 0; i < history.length; i++) {
    const turn = history[i];
    const isLastUser = turn.role === "user" && i === history.length - 1;
    if (isLastUser && (images.length > 0 || docs.length > 0)) {
      const textParts: string[] = [];
      const userText = turn.content.trim() || (images.length > 0 ? "Tolong analisis lampiran ini." : "Tolong analisis dokumen ini.");
      textParts.push(userText);
      if (docs.length > 0) {
        const docBlock = docs.map((d, idx) => "### Dokumen " + (idx + 1) + ": " + d.name + "\n" + d.text).join("\n\n");
        textParts.push("Gunakan isi dokumen berikut sebagai sumber utama jika relevan. Jangan mengarang isi dokumen.\n\n" + docBlock);
      }
      if (images.length > 0) {
        const parts: Array<{ type: "text"; text: string } | { type: "image_url"; image_url: { url: string; detail: "auto" } }> = [];
        parts.push({ type: "text", text: textParts.join("\n\n") });
        for (const img of images) parts.push({ type: "image_url", image_url: { url: img.dataUrl as string, detail: "auto" } });
        out.push({ role: "user", content: parts });
      } else {
        out.push({ role: "user", content: textParts.join("\n\n") });
      }
    } else {
      out.push({ role: turn.role, content: turn.content });
    }
  }
  return [{ role: "system", content: systemPrompt }, ...out];
}

function streamResponse(args: {
  upstream: Response;
  requestedModel: string;
  displayModel: string;
  signal: AbortSignal;
  reservation: { transactionId: string; userId: string; reservedAmount: number };
  retryNonStream?: () => Promise<{ text: string; usage: UsageNumbers | null; finishReason: string | null; upstreamModel: string } | null>;
}) {
  const { upstream, requestedModel, displayModel, signal, reservation, retryNonStream } = args;
  const encoder = new TextEncoder();
  const source = upstream.body;
  if (!source) throw new Error("Upstream response has no body");

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = source.getReader();
      const decoder = new TextDecoder();
      const send = (event: string, data: unknown) => {
        try { controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)); } catch { /* client disconnected */ }
      };

      let buffer = "";
      let receivedChars = 0;
      let upstreamModel = requestedModel;
      let usage: UsageNumbers | null = null;
      let settled = false;
      let finishReason: string | null = null;
      let providerError: string | null = null;
      let sawReasoning = false;
      const startedAt = Date.now();

      const settleSuccess = async () => {
        if (settled) return;
        settled = true;
        const actualAmount = calculateChatCredits({
          modelId: displayModel,
          promptTokens: usage?.promptTokens,
          completionTokens: usage?.completionTokens,
          totalTokens: usage?.totalTokens,
        });
        try {
          const result = await finalizeCreditUsage({
            transactionId: reservation.transactionId,
            userId: reservation.userId,
            actualAmount,
            model: displayModel,
            promptTokens: usage?.promptTokens ?? null,
            completionTokens: usage?.completionTokens ?? null,
            totalTokens: usage?.totalTokens ?? null,
            metadata: { upstream_model: upstreamModel, chars: receivedChars, reserved: reservation.reservedAmount, finish_reason: finishReason },
          });
          send("credits", { balance: result.balance, charged: result.charged, refunded: result.refunded });
        } catch {
          try {
            const result = await finalizeCreditUsage({
              transactionId: reservation.transactionId,
              userId: reservation.userId,
              actualAmount: reservation.reservedAmount,
              model: displayModel,
              promptTokens: usage?.promptTokens ?? null,
              completionTokens: usage?.completionTokens ?? null,
              totalTokens: usage?.totalTokens ?? null,
              metadata: { upstream_model: upstreamModel, chars: receivedChars, fallback: "reserved_amount", finish_reason: finishReason },
            });
            send("credits", { balance: result.balance, charged: result.charged, refunded: result.refunded });
          } catch {
            // pending for reconciliation
          }
        }
      };

      const settleFailure = async (reason: string) => {
        if (settled) return;
        settled = true;
        try {
          const result = await refundCreditReservation({ transactionId: reservation.transactionId, userId: reservation.userId, reason });
          send("credits", { balance: result.balance, charged: 0, refunded: result.refunded });
        } catch {
          // best effort
        }
      };

      send("meta", { model: requestedModel });

      let idleTimer: ReturnType<typeof setTimeout> | null = null;
      let totalTimer: ReturnType<typeof setTimeout> | null = null;
      let cancelReason: string | null = null;
      const resetIdle = () => {
        if (idleTimer) clearTimeout(idleTimer);
        idleTimer = setTimeout(() => { cancelReason = "idle_timeout"; void reader.cancel("idle_timeout").catch(() => {}); }, UPSTREAM_STREAM_IDLE_MS);
      };
      try {
        resetIdle();
        totalTimer = setTimeout(() => { cancelReason = "total_timeout"; void reader.cancel("total_timeout").catch(() => {}); }, 55000);
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          resetIdle();
          buffer += decoder.decode(value, { stream: true });

          let newlineIndex = buffer.indexOf("\n");
          while (newlineIndex !== -1) {
            const line = buffer.slice(0, newlineIndex).replace(/\r$/, "");
            buffer = buffer.slice(newlineIndex + 1);
            newlineIndex = buffer.indexOf("\n");

            if (!line.startsWith("data:")) {
              const t = line.trimStart().toLowerCase();
              if (t.startsWith("<!doctype html") || t.startsWith("<html") || t.startsWith("<head") || t.startsWith("<body")) {
                providerError = "Provider mengembalikan halaman HTML (bukan respons API).";
                cancelReason = "bad_response";
                void reader.cancel("bad_response").catch(() => {});
                buffer = "";
                newlineIndex = -1;
                break;
              }
              continue;
            }
            const payload = line.slice(5).trim();
            if (!payload) continue;
            if (payload === "[DONE]") { buffer = ""; newlineIndex = -1; break; }

            let chunk: Record<string, unknown>;
            try { chunk = JSON.parse(payload) as Record<string, unknown>; } catch { continue; }

            if (typeof chunk.model === "string") upstreamModel = chunk.model;
            const parsedUsage = readUsage(chunk.usage);
            if (parsedUsage) usage = parsedUsage;
            const err = extractChunkError(chunk);
            if (err) providerError = err;
            const fr = extractFinishReason(chunk);
            if (fr) finishReason = fr;
            if (!sawReasoning) {
              const choices = Array.isArray(chunk.choices) ? chunk.choices : [];
              const c0 = (choices[0] ?? {}) as Record<string, unknown>;
              const delta = ((c0.delta ?? c0.message) ?? {}) as Record<string, unknown>;
              if (typeof delta.reasoning === "string" || typeof delta.reasoning_content === "string" || Array.isArray(delta.reasoning_details)) {
                sawReasoning = true;
              }
            }

            const text = extractDeltaText(chunk);
            if (text) { receivedChars += text.length; send("delta", { text }); }
          }
        }

        logAiEvent("stream_complete", { model: upstreamModel, chars: receivedChars, finishReason, durationMs: Date.now() - startedAt, hadUsage: Boolean(usage), sawReasoning, providerError: providerError ? "yes" : "no" });

        if (receivedChars === 0) {
          // Some providers/models return reasoning-only or empty stream; try one non-stream fallback.
          let recovered: { text: string; usage: UsageNumbers | null; finishReason: string | null; upstreamModel: string } | null = null;
          if (!providerError && retryNonStream) {
            try {
              recovered = await retryNonStream();
            } catch {
              recovered = null;
            }
          }

          if (recovered?.text) {
            upstreamModel = recovered.upstreamModel || upstreamModel;
            usage = recovered.usage ?? usage;
            finishReason = recovered.finishReason ?? finishReason;
            receivedChars = recovered.text.length;
            send("delta", { text: recovered.text });
            await settleSuccess();
            send("done", { model: upstreamModel, chars: receivedChars, usage, finishReason });
            logAiEvent("stream_recovered_non_stream", { model: upstreamModel, chars: receivedChars, finishReason });
          } else {
            const failureReason =
              cancelReason === "idle_timeout" || cancelReason === "total_timeout"
                ? "timeout"
                : cancelReason === "bad_response"
                  ? "provider_bad_response"
                  : "empty_response";
            await settleFailure(failureReason);
            const lengthHint = finishReason === "length" ? " (respons terpotong/budget token habis)" : "";
            const message = providerError
              ? (cancelReason === "bad_response"
                  ? `Provider AI mengembalikan respons tidak valid (${upstreamModel}). ${providerError}`
                  : `Model AI (${upstreamModel}) mengembalikan error: ${providerError}`)
              : cancelReason === "idle_timeout" || cancelReason === "total_timeout"
                ? `AI (${upstreamModel}) tidak mengirim jawaban tepat waktu. Coba lagi.`
                : `AI (${upstreamModel}) tidak menghasilkan jawaban${lengthHint}. Coba lagi atau pilih model lain.`;
            logAiEvent("empty_response_detail", { model: upstreamModel, finishReason, hadUsage: Boolean(usage), sawReasoning, providerError: Boolean(providerError), cancelReason });
            send("error", { code: failureReason === "timeout" ? "timeout" : failureReason === "provider_bad_response" ? "provider_bad_response" : "empty_response", message });
          }
        } else {
          await settleSuccess();
          send("done", { model: upstreamModel, chars: receivedChars, usage, finishReason });
        }
      } catch {
        logAiEvent("stream_error", { model: upstreamModel, durationMs: Date.now() - startedAt, aborted: signal.aborted });
        if (signal.aborted) {
          await settleFailure("cancelled");
        } else {
          await settleFailure("stream_error");
          send("error", { code: "stream_error", message: "Koneksi ke model AI terputus di tengah jawaban. Coba lagi." });
        }
      } finally {
        if (idleTimer) clearTimeout(idleTimer);
        if (totalTimer) clearTimeout(totalTimer);
        if (!settled) await settleFailure("aborted");
        try { controller.close(); } catch { /* closed */ }
        try { reader.releaseLock(); } catch { /* ignore */ }
      }
    },
    cancel() { source.cancel().catch(() => {}); },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" },
  });
}
export async function POST(request: Request) {
  const startedAt = Date.now();
  const supabase = await createSupabaseServerClient();
  if (!supabase) return jsonError(503, "not_configured", "Supabase belum dikonfigurasi.");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return jsonError(401, "unauthorized", "Anda harus masuk untuk menggunakan AI.");

  const rate = checkRateLimit(user.id);
  if (!rate.ok) {
    return jsonError(429, "rate_limited", `Terlalu banyak permintaan dalam waktu singkat. Coba lagi dalam ${rate.retryAfterSec} detik.`);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "invalid_request", "Format permintaan tidak valid.");
  }

  const record = (body ?? {}) as Record<string, unknown>;
  const history = prepareHistory(record.messages);
  const { attachments, error: attachmentError } = await parseIncomingAttachments(record.attachments);
  if (attachmentError) return jsonError(400, "invalid_attachment", attachmentError);
  if (history.length === 0 && attachments.length === 0) {
    return jsonError(400, "empty_message", "Pesan tidak boleh kosong.");
  }
  if (history.length === 0 && attachments.length > 0) {
    history.push({ role: "user", content: attachments.some((a) => a.kind === "image") ? "Tolong analisis gambar ini." : "Tolong analisis dokumen ini." });
  }

  logAiEvent("request_received", {
    userId: user.id.slice(0, 8),
    historyCount: history.length,
    attachments: attachments.length,
    hasImages: attachments.some((a) => a.kind === "image"),
    hasDocs: attachments.some((a) => a.kind === "document"),
    model: typeof record.model === "string" ? record.model : null,
  });

  const config = readConfig();
  if (!config.apiKey) {
    return jsonError(503, "not_configured", "Layanan AI belum dikonfigurasi di server. Tambahkan NINEROUTER_API_KEY.");
  }

  const hasImages = attachments.some((a) => a.kind === "image");
  const hasDocs = attachments.some((a) => a.kind === "document");
  const models = candidateModels(record.model, config, hasImages);
  if (models.length === 0) {
    return jsonError(503, "not_configured", hasImages
      ? "Belum ada model vision yang dikonfigurasi. Set NINEROUTER_VISION_MODEL ke model yang mendukung gambar."
      : "Belum ada model AI yang dikonfigurasi.");
  }

  const displayModel = isChatModelId(record.model) ? record.model : "saku-1";
  const systemPrompt = getSystemPrompt(record.mode);
  const codingMode = isCodingMode(record.mode);
  const maxTokens = hasImages ? 2048 : codingMode ? 4096 : 4096;
  const docChars = attachments.filter((a) => a.kind === "document").reduce((sum, a) => sum + (a.text?.length ?? 0), 0);
  const messageChars = history.reduce((sum, turn) => sum + turn.content.length, 0) + systemPrompt.length + attachments.filter((a)=>a.kind==="image").length * 1200 + Math.min(docChars, 20000);
  const reserveAmount = estimateChatCredits({ modelId: displayModel, messageChars, maxOutputTokens: maxTokens });

  let reservation: { transactionId: string; balanceAfter: number } | null = null;
  try {
    const account = await getOrCreateCreditAccount(user.id);
    if (account.balance < 1) {
      return jsonError(402, "insufficient_credits", "Kredit Anda habis. Tingkatkan paket atau tunggu reset otomatis 24 jam.");
    }
    if (account.balance < reserveAmount) {
      return jsonError(402, "insufficient_credits", `Kredit Anda tidak cukup untuk permintaan ini. Perkiraan kebutuhan ${reserveAmount} kredit, saldo Anda ${account.balance} kredit.`);
    }
    const modeValue = typeof record.mode === "string" ? record.mode : "general";
    const feature = hasImages
      ? "chat_vision"
      : hasDocs
        ? "chat_document"
        : modeValue && modeValue !== "general"
          ? `tool_${modeValue}`
          : "chat";

    const reserved = await reserveCredits({
      userId: user.id,
      amount: reserveAmount,
      type: "chat",
      feature,
      model: displayModel,
      metadata: { mode: modeValue, reserveAmount, hasImages, hasDocs, attachmentCount: attachments.length },
    });
    reservation = { transactionId: reserved.transactionId, balanceAfter: reserved.balanceAfter };
  } catch (error) {
    if (error instanceof CreditServiceError) {
      const status = error.code === "insufficient_credits" ? 402 : error.code === "not_configured" ? 503 : 500;
      return jsonError(status, error.code, error.message);
    }
    return jsonError(500, "credit_error", "Gagal memeriksa kredit. Coba lagi.");
  }

  const messages = buildMessages(systemPrompt, history, attachments);
  let lastError: ErrorInfo = { status: 502, code: "unknown", message: "Layanan AI tidak merespons. Coba lagi." };

  for (const model of models) {
    const requestStartedAt = Date.now();
    let upstream: Response;
    const timeoutController = new AbortController();
    const timeout = setTimeout(() => timeoutController.abort(new Error("upstream_timeout")), UPSTREAM_TIMEOUT_MS);
    const onClientAbort = () => timeoutController.abort(request.signal.reason);
    if (request.signal.aborted) onClientAbort();
    else request.signal.addEventListener("abort", onClientAbort, { once: true });
    try {
      upstream = await fetch(`${config.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
          ...(process.env.OPENROUTER_SITE_URL ? { "HTTP-Referer": process.env.OPENROUTER_SITE_URL } : {}),
          ...(process.env.OPENROUTER_APP_NAME ? { "X-Title": process.env.OPENROUTER_APP_NAME } : {}),
        },
        body: JSON.stringify({
          model,
          stream: true,
          temperature: codingMode ? 0.2 : 0.7,
          max_tokens: maxTokens,
          messages,
        }),
        signal: timeoutController.signal,
      });
    } catch {
      clearTimeout(timeout);
      request.signal.removeEventListener("abort", onClientAbort);
      if (request.signal.aborted) {
        await refundCreditReservation({ transactionId: reservation.transactionId, userId: user.id, reason: "cancelled_before_upstream" }).catch(() => {});
        return new Response(null, { status: 499 });
      }
      const isTimeout = timeoutController.signal.aborted;
      lastError = isTimeout
        ? { status: 504, code: "timeout", message: `Model AI (${model}) tidak merespons tepat waktu. Coba model lain.` }
        : { status: 502, code: "network", message: "Tidak dapat terhubung ke layanan AI. Periksa koneksi server/provider." };
      logAiEvent(isTimeout ? "upstream_timeout" : "upstream_network_error", { model, hasImages, durationMs: Date.now() - requestStartedAt });
      continue;
    }
    clearTimeout(timeout);
    request.signal.removeEventListener("abort", onClientAbort);

    const contentType = upstream.headers.get("content-type") ?? "";
    const finalUrl = upstream.url || "";
    const redirectedHost = finalUrl ? isRedirectedToUnexpectedHost(finalUrl, config.baseUrl) : false;

    if (!upstream.ok) {
      const errorBody = await upstream.text().catch(() => "");
      const safeBody = sanitizeProviderText(errorBody);
      const mapped = mapUpstreamError(upstream.status, errorBody);
      const detail = safeBody && !looksLikeHtml(errorBody) ? safeBody : "";
      lastError = {
        status: upstream.status || 502,
        code: looksLikeHtml(errorBody) ? "provider_bad_response" : mapped.code,
        message: looksLikeHtml(errorBody)
          ? "Provider AI mengembalikan respons HTML yang tidak valid. Periksa konfigurasi provider."
          : (detail && [400, 404, 415, 422].includes(upstream.status))
            ? `${mapped.message} (Detail: ${detail})`
            : mapped.message,
      };
      logAiEvent("upstream_http_error", { model, status: upstream.status, code: lastError.code, hasImages, durationMs: Date.now() - requestStartedAt, contentType, finalUrl: finalUrl || null, redirectedHost, bodyPreview: safeBody || null });
      continue;
    }

    if (redirectedHost || contentType.includes("text/html")) {
      const body = await upstream.text().catch(() => "");
      const safeBody = sanitizeProviderText(body);
      logAiEvent("upstream_bad_content_type", { model, status: upstream.status, contentType, finalUrl: finalUrl || null, redirectedHost, hasImages, durationMs: Date.now() - requestStartedAt, bodyPreview: safeBody || null });
      lastError = {
        status: 502,
        code: "provider_bad_response",
        message: redirectedHost
          ? "Provider AI mengarahkan ke alamat yang tidak valid. Periksa konfigurasi NINEROUTER_API_URL."
          : "Provider AI mengembalikan HTML, bukan respons API yang valid.",
      };
      continue;
    }

    logAiEvent("upstream_ok", { model, status: upstream.status, contentType, hasImages, durationMs: Date.now() - requestStartedAt, finalUrl: finalUrl || null, redirectedHost });

    // Non-stream JSON fallback (some providers ignore stream:true)
    if (contentType.includes("application/json") && !contentType.includes("text/event-stream")) {
      const raw = await upstream.text().catch(() => "");
      try {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        const text = extractDeltaText(parsed);
        const usage = readUsage(parsed.usage);
        const finishReason = extractFinishReason(parsed);
        const upstreamModel = typeof parsed.model === "string" ? parsed.model : model;
        logAiEvent("upstream_json_response", { model: upstreamModel, status: upstream.status, chars: text.length, finishReason, hasImages, durationMs: Date.now() - requestStartedAt });
        if (!text) {
          lastError = { status: 502, code: "empty_response", message: `AI (${upstreamModel}) tidak menghasilkan jawaban. Coba lagi atau pilih model lain.` };
          continue;
        }
        const actualAmount = calculateChatCredits({
          modelId: displayModel,
          promptTokens: usage?.promptTokens,
          completionTokens: usage?.completionTokens,
          totalTokens: usage?.totalTokens,
        });
        const finalized = await finalizeCreditUsage({
          transactionId: reservation.transactionId,
          userId: user.id,
          actualAmount,
          model: displayModel,
          promptTokens: usage?.promptTokens ?? null,
          completionTokens: usage?.completionTokens ?? null,
          totalTokens: usage?.totalTokens ?? null,
          metadata: { upstream_model: upstreamModel, chars: text.length, finish_reason: finishReason, mode: "json_fallback" },
        }).catch(() => null);

        const encoder = new TextEncoder();
        const body = new ReadableStream<Uint8Array>({
          start(controller) {
            const send = (event: string, data: unknown) => controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
            send("meta", { model: upstreamModel });
            send("delta", { text });
            if (finalized) send("credits", { balance: finalized.balance, charged: finalized.charged, refunded: finalized.refunded });
            send("done", { model: upstreamModel, chars: text.length, usage, finishReason });
            controller.close();
          },
        });
        return new Response(body, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive" } });
      } catch {
        lastError = { status: 502, code: "invalid_response", message: "Respons provider AI tidak bisa diproses. Coba lagi." };
        continue;
      }
    }

    if (!upstream.body) {
      lastError = { status: 502, code: "empty_response", message: `Respons AI kosong dari model (${model}). Coba lagi.` };
      continue;
    }

    try {
      logAiEvent("upstream_stream_start", { model, hasImages, durationMs: Date.now() - requestStartedAt });
      return streamResponse({
        upstream,
        requestedModel: model,
        displayModel,
        signal: request.signal,
        reservation: { transactionId: reservation.transactionId, userId: user.id, reservedAmount: reserveAmount },
        retryNonStream: async () => {
          if (request.signal.aborted) return null;
          const retryController = new AbortController();
          const retryTimeout = setTimeout(() => retryController.abort(new Error("upstream_timeout")), UPSTREAM_TIMEOUT_MS);
          try {
            const res = await fetch(`${config.baseUrl}/chat/completions`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${config.apiKey}`,
                ...(process.env.OPENROUTER_SITE_URL ? { "HTTP-Referer": process.env.OPENROUTER_SITE_URL } : {}),
                ...(process.env.OPENROUTER_APP_NAME ? { "X-Title": process.env.OPENROUTER_APP_NAME } : {}),
              },
              body: JSON.stringify({
                model,
                stream: false,
                temperature: codingMode ? 0.2 : 0.7,
                max_tokens: maxTokens,
                messages,
              }),
              signal: retryController.signal,
            });
            clearTimeout(retryTimeout);
            if (!res.ok) return null;
            const raw = await res.text().catch(() => "");
            const parsed = JSON.parse(raw) as Record<string, unknown>;
            const text = extractDeltaText(parsed);
            if (!text) return null;
            return {
              text,
              usage: readUsage(parsed.usage),
              finishReason: extractFinishReason(parsed),
              upstreamModel: typeof parsed.model === "string" ? parsed.model : model,
            };
          } catch {
            clearTimeout(retryTimeout);
            return null;
          }
        },
      });
    } catch {
      lastError = { status: 502, code: "stream_error", message: "Respons AI tidak valid. Coba lagi." };
    }
  }

  await refundCreditReservation({ transactionId: reservation.transactionId, userId: user.id, reason: "upstream_failed" }).catch(() => {});
  if (request.signal.aborted) return new Response(null, { status: 499 });
  logAiEvent("request_failed", { code: lastError.code, status: lastError.status, hasImages, durationMs: Date.now() - startedAt });
  const status = lastError.status >= 400 && lastError.status < 600 ? lastError.status : 502;
  return jsonError(status, lastError.code, lastError.message);
}
