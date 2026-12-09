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
