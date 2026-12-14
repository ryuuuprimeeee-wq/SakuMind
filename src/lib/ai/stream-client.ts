export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export type ChatAttachmentPayload = {
  dataUrl: string;
  mimeType: string;
  name: string;
};

export class ChatRequestError extends Error {
  code: string;
  status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "ChatRequestError";
    this.code = code;
    this.status = status;
  }
}

type StreamChatArgs = {
  messages: ChatTurn[];
  model: string;
  mode?: string;
  attachments?: ChatAttachmentPayload[];
  signal: AbortSignal;
  onDelta: (text: string) => void;
  onCredits?: (credits: { balance: number; charged: number; refunded: number }) => void;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

/**
 * Sends the conversation to our server route and forwards streamed text
 * deltas. Resolves with the upstream model name and the number of characters
 * received; throws ChatRequestError with a user-friendly message on failure.
 */
const CLIENT_CHAT_TIMEOUT_MS = 90000;

export async function streamChat({ messages, model, mode, attachments, signal, onDelta, onCredits }: StreamChatArgs) {
  const timeoutSignal = AbortSignal.timeout(CLIENT_CHAT_TIMEOUT_MS);
  const combinedSignal = typeof AbortSignal.any === "function"
    ? AbortSignal.any([signal, timeoutSignal])
    : signal;

  let response: Response;
  try {
    response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, model, mode, attachments }),
      signal: combinedSignal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    if (timeoutSignal.aborted) {
      throw new ChatRequestError(
        "Permintaan AI terlalu lama tanpa respons. Coba lagi.",
        "timeout",
        504,
      );
    }
    throw new ChatRequestError(
      "Tidak dapat menghubungi server AI. Periksa koneksi Anda.",
      "network",
      0,
    );
  }

  if (!response.ok) {
    let message = "Layanan AI sedang bermasalah. Coba lagi sebentar.";
    let code = "request_failed";
    try {
      const payload = asRecord(await response.json());
      const errorPayload = asRecord(payload?.error);
      if (typeof errorPayload?.message === "string") message = errorPayload.message;
      if (typeof errorPayload?.code === "string") code = errorPayload.code;
    } catch {
      // Keep the fallback message when the body is not JSON.
    }
    throw new ChatRequestError(message, code, response.status);
  }

  if (!response.body) {
    throw new ChatRequestError("Respons AI kosong. Coba lagi.", "empty_response", 502);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let modelName = model;
  let chars = 0;
  let streamError: string | null = null;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      let separator = buffer.indexOf("\n\n");
      while (separator !== -1) {
        const rawEvent = buffer.slice(0, separator);
        buffer = buffer.slice(separator + 2);
        separator = buffer.indexOf("\n\n");

        let event = "message";
        const dataLines: string[] = [];

        for (const line of rawEvent.split("\n")) {
          if (line.startsWith("event:")) {
            event = line.slice(6).trim();
          } else if (line.startsWith("data:")) {
            dataLines.push(line.slice(5).trim());
          }
        }

        if (dataLines.length === 0) continue;

        let data: Record<string, unknown> | null;
        try {
          data = asRecord(JSON.parse(dataLines.join("\n")));
        } catch {
          continue;
        }
        if (!data) continue;

        if (event === "delta" && typeof data.text === "string") {
          chars += data.text.length;
          onDelta(data.text);
        } else if (event === "meta" && typeof data.model === "string") {
          modelName = data.model;
        } else if (event === "done") {
          if (typeof data.model === "string") modelName = data.model;
          if (typeof data.chars === "number") chars = data.chars;
        } else if (event === "credits") {
          const balance = typeof data.balance === "number" ? data.balance : null;
          const charged = typeof data.charged === "number" ? data.charged : 0;
          const refunded = typeof data.refunded === "number" ? data.refunded : 0;
          if (balance !== null) onCredits?.({ balance, charged, refunded });
        } else if (event === "error") {
          streamError =
            typeof data.message === "string"
              ? data.message
              : "Koneksi ke model AI terputus di tengah jawaban.";
        }
      }
    }
  } catch (error) {
    if (signal.aborted) throw error;
    if (timeoutSignal.aborted) {
      throw new ChatRequestError("Permintaan AI terlalu lama tanpa respons. Coba lagi.", "timeout", 504);
    }
    throw error;
  }

  if (streamError) {
    throw new ChatRequestError(streamError, "stream_error", 502);
  }
  if (chars === 0) {
    throw new ChatRequestError(
      "AI tidak menghasilkan jawaban. Coba lagi atau pilih model lain.",
      "empty_response",
      502,
    );
  }

  return { model: modelName, chars };
}
