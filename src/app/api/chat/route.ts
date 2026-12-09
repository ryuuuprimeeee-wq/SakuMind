import { getChatModel, isChatModelId, isCodingMode } from "@/lib/ai/models";
import { getSystemPrompt, prepareHistory } from "@/lib/ai/prompt";

export const maxDuration = 60;

type AiConfig = {
  baseUrl: string;
  apiKey: string;
  envModel: string | null;
  envFallbacks: string[];
};

type ErrorInfo = {
  status: number;
  code: string;
  message: string;
};

function jsonError(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status });
}

function readConfig(): AiConfig {
  const baseUrl = (process.env.NINEROUTER_API_URL ?? "http://localhost:20128/v1").replace(
    /\/+$/,
    "",
  );
  const envModel = process.env.NINEROUTER_MODEL?.trim() || null;
  const envFallbacks = (process.env.NINEROUTER_FALLBACK_MODELS ?? "")
    .split(",")
    .map((model) => model.trim())
    .filter((model) => model.length > 0);

  return {
    baseUrl,
    apiKey: process.env.NINEROUTER_API_KEY?.trim() ?? "",
    envModel,
    envFallbacks,
  };
}

function candidateModels(requested: unknown, config: AiConfig): string[] {
  const preset = getChatModel(requested);
  const list = [...preset.upstream];

  // Only honour the env primary when the client did not pick a known preset.
  if (!isChatModelId(requested) && config.envModel) {
    list.unshift(config.envModel);
  }
  list.push(...config.envFallbacks);

  return Array.from(new Set(list.filter(Boolean)));
}

function mapUpstreamError(status: number, rawBody: string): Omit<ErrorInfo, "status"> {
  const body = rawBody.toLowerCase();

  if (status === 401 || status === 403) {
    return {
      code: "unauthorized",
      message:
        "Kunci akses AI ditolak. Periksa NINEROUTER_API_KEY di server dan pastikan 9Router aktif.",
    };
  }
  if (status === 404) {
    return {
      code: "model_missing",
      message: "Model AI tidak ditemukan di 9Router. Periksa konfigurasi model.",
    };
  }
  if (
    status === 429 ||
    body.includes("rate_limit") ||
    body.includes("free usage limit") ||
    body.includes("monthly_request_count") ||
    body.includes("reached the limit")
  ) {
    return {
      code: "rate_limit",
      message:
        "Batas pemakaian model AI tercapai. Tunggu sebentar atau pilih model lain.",
    };
  }
  if (status === 503 || status === 502 || body.includes("model is unavailable")) {
    return {
      code: "provider_unavailable",
      message: "Penyedia model sedang tidak tersedia. Coba lagi sebentar.",
    };
  }
  if (status === 400) {
    return {
      code: "bad_request",
      message: "Permintaan ke model AI tidak valid. Coba ubah pesan atau model.",
    };
  }
  return {
    code: "upstream_error",
    message: "Layanan AI sedang bermasalah. Coba lagi sebentar.",
  };
}

function streamResponse(upstream: Response, requestedModel: string, signal: AbortSignal) {
  const encoder = new TextEncoder();
  const source = upstream.body;

  if (!source) {
    throw new Error("Upstream response has no body");
  }

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = source.getReader();
      const decoder = new TextDecoder();

      const send = (event: string, data: unknown) => {
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
          );
        } catch {
          // The client may have disconnected; ignore enqueue failures.
        }
      };

      let buffer = "";
      let receivedChars = 0;
      let upstreamModel = requestedModel;
      let usage: unknown = null;

      send("meta", { model: requestedModel });

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          let newlineIndex = buffer.indexOf("\n");
          while (newlineIndex !== -1) {
            const line = buffer.slice(0, newlineIndex).replace(/\r$/, "");
            buffer = buffer.slice(newlineIndex + 1);
            newlineIndex = buffer.indexOf("\n");

            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (!payload) continue;
            if (payload === "[DONE]") {
              buffer = "";
              break;
            }

            let chunk: Record<string, unknown>;
            try {
              chunk = JSON.parse(payload) as Record<string, unknown>;
            } catch {
              continue;
            }

            if (typeof chunk.model === "string") upstreamModel = chunk.model;
            if (chunk.usage) usage = chunk.usage;

            const choices = chunk.choices;
            if (!Array.isArray(choices) || choices.length === 0) continue;
            const choice = choices[0] as Record<string, unknown>;
            const delta = choice.delta as Record<string, unknown> | undefined;
            const text = delta?.content;

            if (typeof text === "string" && text.length > 0) {
              receivedChars += text.length;
              send("delta", { text });
            }
          }
        }

        send("done", { model: upstreamModel, chars: receivedChars, usage });
      } catch {
        if (!signal.aborted) {
          send("error", {
            code: "stream_error",
            message: "Koneksi ke model AI terputus di tengah jawaban. Coba lagi.",
          });
        }
      } finally {
        try {
          controller.close();
        } catch {
          // Already closed or cancelled.
        }
        try {
          reader.releaseLock();
        } catch {
          // Ignore release failures.
        }
      }
    },
    cancel() {
      source.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "invalid_request", "Format permintaan tidak valid.");
  }

  const record = (body ?? {}) as Record<string, unknown>;
  const history = prepareHistory(record.messages);

  if (history.length === 0) {
    return jsonError(400, "empty_message", "Pesan tidak boleh kosong.");
  }

  const config = readConfig();
  if (!config.apiKey) {
    return jsonError(
      503,
      "not_configured",
      "Layanan AI belum dikonfigurasi di server. Tambahkan NINEROUTER_API_KEY.",
    );
  }

  const models = candidateModels(record.model, config);
  const systemPrompt = getSystemPrompt(record.mode);
  const codingMode = isCodingMode(record.mode);
  let lastError: ErrorInfo = {
    status: 502,
    code: "unknown",
    message: "Layanan AI tidak merespons. Coba lagi.",
  };

  for (const model of models) {
    let upstream: Response;

    try {
      upstream = await fetch(`${config.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model,
          stream: true,
          temperature: codingMode ? 0.2 : 0.7,
          max_tokens: codingMode ? 3072 : 2048,
          messages: [{ role: "system", content: systemPrompt }, ...history],
        }),
        signal: request.signal,
      });
    } catch {
      if (request.signal.aborted) {
        return new Response(null, { status: 499 });
      }
      lastError = {
        status: 502,
        code: "network",
        message:
          "Tidak dapat terhubung ke layanan AI. Pastikan 9Router berjalan di server.",
      };
      continue;
    }

    if (!upstream.ok || !upstream.body) {
      const errorBody = await upstream.text().catch(() => "");
      lastError = {
        status: upstream.status || 502,
        ...mapUpstreamError(upstream.status, errorBody),
      };
      continue;
    }

    try {
      return streamResponse(upstream, model, request.signal);
    } catch {
      lastError = {
        status: 502,
        code: "stream_error",
        message: "Respons AI tidak valid. Coba lagi.",
      };
    }
  }

  if (request.signal.aborted) {
    return new Response(null, { status: 499 });
  }

  const status = lastError.status >= 400 && lastError.status < 600 ? lastError.status : 502;
  return jsonError(status, lastError.code, lastError.message);
}
