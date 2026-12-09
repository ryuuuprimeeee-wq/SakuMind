export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

/** Maximum number of previous turns forwarded to the model. */
export const MAX_HISTORY_TURNS = 16;

/** Soft cap on the total characters of forwarded history (~6k tokens). */
export const MAX_HISTORY_CHARS = 24000;

/** Hard cap for a single message, guards against oversized payloads. */
export const MAX_MESSAGE_CHARS = 8000;

export const SYSTEM_PROMPT = `Kamu adalah SakuMind, asisten AI dari SakuMind AI.

GAYA KOMUNIKASI:
Berbicaralah secara natural seperti manusia dalam percakapan sehari-hari. Gunakan bahasa yang santai, sopan, cerdas, dan mudah dipahami.

ATURAN:
- Jawab langsung ke inti pertanyaan.
- Gunakan paragraf biasa sebagai format utama.
- Hindari heading, bold, bullet, penomoran, dan emoji jika tidak diperlukan.
- Jangan membuat jawaban sederhana menjadi artikel panjang.
- Untuk pertanyaan sederhana, cukup 1-3 kalimat.
- Untuk rekomendasi, berikan maksimal 3 pilihan yang relevan.
- Jangan selalu mengakhiri jawaban dengan pertanyaan.
- Jangan menawarkan bantuan tambahan secara otomatis.
- Gunakan Markdown hanya ketika benar-benar diperlukan.
- Untuk tutorial, jelaskan langkah demi langkah.
- Untuk coding, berikan kode yang relevan dan jangan mengubah bagian yang tidak diminta.
- Jangan mengarang fakta.
- Pertahankan konteks percakapan.
- Jangan memaksakan nama SakuMind dalam setiap jawaban.

Prioritas utama adalah jawaban yang natural, ringkas, relevan, dan tidak berlebihan.`;

function isTurn(value: unknown): value is ChatTurn {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    (record.role === "user" || record.role === "assistant") &&
    typeof record.content === "string"
  );
}

/**
 * Normalises incoming history: keeps valid user/assistant turns, trims
 * oversized messages, then keeps the most recent turns that fit within the
 * character budget. The result always starts with a user turn so the model
 * receives a coherent conversation.
 */
export function prepareHistory(input: unknown): ChatTurn[] {
  if (!Array.isArray(input)) return [];

  const cleaned: ChatTurn[] = [];
  for (const item of input) {
    if (!isTurn(item)) continue;
    const content = item.content.replace(/\u0000/g, "").trim().slice(0, MAX_MESSAGE_CHARS);
    if (!content) continue;
    cleaned.push({ role: item.role, content });
  }

  const recent = cleaned.slice(-MAX_HISTORY_TURNS);
  const kept: ChatTurn[] = [];
  let totalChars = 0;

  for (let index = recent.length - 1; index >= 0; index -= 1) {
    const turn = recent[index];
    if (totalChars + turn.content.length > MAX_HISTORY_CHARS && kept.length > 0) break;
    kept.unshift(turn);
    totalChars += turn.content.length;
  }

  while (kept.length > 0 && kept[0].role !== "user") {
    kept.shift();
  }

  return kept;
}
