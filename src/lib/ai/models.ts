/**
 * Display models exposed in the UI. The `upstream` field lists the real 9Router
 * model ids to try, in order. These values contain no secrets and are safe to
 * import on the client.
 */
export type ChatModelId = "saku-1" | "saku-1-pro" | "saku-fast";

export type ChatModelPreset = {
  id: ChatModelId;
  label: string;
  hint: string;
  upstream: string[];
};

export const DEFAULT_MODEL_ID: ChatModelId = "saku-1";

export const chatModels: ChatModelPreset[] = [
  {
    id: "saku-1",
    label: "Saku-1",
    hint: "Seimbang untuk percakapan sehari-hari",
    upstream: ["openrouter/free"],
  },
  {
    id: "saku-1-pro",
    label: "Saku-1 Pro",
    hint: "Jawaban lebih mendalam dan terstruktur",
    upstream: ["openrouter/free"],
  },
  {
    id: "saku-fast",
    label: "Saku Fast",
    hint: "Cepat untuk pertanyaan singkat",
    upstream: ["openrouter/free"],
  },
];

export function isChatModelId(value: unknown): value is ChatModelId {
  return typeof value === "string" && chatModels.some((model) => model.id === value);
}

export function getChatModel(id: unknown): ChatModelPreset {
  return chatModels.find((model) => model.id === id) ?? chatModels[0];
}

export type ToolModeId = "general" | "programmer" | "writer" | "researcher";

export type ToolMode = {
  id: ToolModeId;
  label: string;
  hint: string;
  greeting: string;
  starter: string;
};

export const DEFAULT_TOOL_MODE: ToolModeId = "general";

export const toolModes: ToolMode[] = [
  {
    id: "general",
    label: "General Assistant",
    hint: "Pertanyaan sehari-hari dan diskusi umum",
    greeting:
      "Saya SakuMind. Tanyakan apa saja, dari ide sampai solusi sehari-hari.",
    starter: "Bantu saya merencanakan agenda belajar minggu ini.",
  },
  {
    id: "programmer",
    label: "Programmer",
    hint: "Kode, debug, dan penjelasan teknis",
    greeting:
      "Mode Programmer aktif. Kirim kode, error, atau fitur yang ingin kamu buat.",
    starter: "Periksa fungsi JavaScript ini dan jelaskan bug-nya.",
  },
  {
    id: "writer",
    label: "Writer",
    hint: "Menulis, merapikan, dan menyunting teks",
    greeting:
      "Mode Writer aktif. Saya bisa bantu menulis, merapikan, atau memperbaiki teksmu.",
    starter: "Bantu tulis email profesional untuk meminta update proyek.",
  },
  {
    id: "researcher",
    label: "Researcher",
    hint: "Riset, analisis, dan perbandingan konsep",
    greeting:
      "Mode Researcher aktif. Saya bisa bantu menganalisis, membandingkan, dan menjelaskan topik.",
    starter: "Jelaskan perbedaan React dan Next.js secara ringkas.",
  },
];

export function isToolModeId(value: unknown): value is ToolModeId {
  return typeof value === "string" && toolModes.some((mode) => mode.id === value);
}

export function getToolMode(id: unknown): ToolMode {
  return toolModes.find((mode) => mode.id === id) ?? toolModes[0];
}
