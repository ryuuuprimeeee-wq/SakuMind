export type CreditFeature = "chat" | "image";

export type ModelCreditConfig = {
  inputPer1k: number;
  outputPer1k: number;
  base: number;
  min: number;
};

const DEFAULT_CHAT_COST: ModelCreditConfig = {
  base: 1,
  inputPer1k: 1,
  outputPer1k: 2,
  min: 1,
};

// Per display-model config. Keys are SakuMind model ids.
export const CHAT_MODEL_COSTS: Record<string, ModelCreditConfig> = {
  "saku-1": { base: 1, inputPer1k: 1, outputPer1k: 2, min: 1 },
  "saku-1-pro": { base: 2, inputPer1k: 2, outputPer1k: 4, min: 2 },
  "saku-fast": { base: 1, inputPer1k: 1, outputPer1k: 1, min: 1 },
};

export const IMAGE_CREDIT_COST = {
  // Per image, standard square generation.
  default: 50,
  "1024x1024": 50,
  "1024x1792": 70,
  "1792x1024": 70,
} as const;

export function getChatModelCost(modelId: string): ModelCreditConfig {
  return CHAT_MODEL_COSTS[modelId] ?? DEFAULT_CHAT_COST;
}

export function estimateChatCredits(args: {
  modelId: string;
  messageChars: number;
  maxOutputTokens: number;
}): number {
  const cost = getChatModelCost(args.modelId);
  // Rough estimate: ~4 chars per token for mixed ID/EN text.
  const estimatedPromptTokens = Math.ceil(args.messageChars / 4);
  const inputCost = (estimatedPromptTokens / 1000) * cost.inputPer1k;
  const outputCost = (args.maxOutputTokens / 1000) * cost.outputPer1k;
  return Math.max(cost.min, Math.ceil(cost.base + inputCost + outputCost));
}

export function calculateChatCredits(args: {
  modelId: string;
  promptTokens?: number | null;
  completionTokens?: number | null;
  totalTokens?: number | null;
}): number {
  const cost = getChatModelCost(args.modelId);
  const promptTokens = Math.max(0, args.promptTokens ?? 0);
  const completionTokens = Math.max(0, args.completionTokens ?? 0);

  if (promptTokens === 0 && completionTokens === 0) {
    // Provider did not return usage. Fall back to a minimal safe charge.
    const total = Math.max(0, args.totalTokens ?? 0);
    if (total > 0) {
      return Math.max(cost.min, Math.ceil(cost.base + (total / 1000) * cost.outputPer1k));
    }
    return cost.min;
  }

  const inputCost = (promptTokens / 1000) * cost.inputPer1k;
  const outputCost = (completionTokens / 1000) * cost.outputPer1k;
  return Math.max(cost.min, Math.ceil(cost.base + inputCost + outputCost));
}

export function getImageCreditCost(size?: string): number {
  if (size && size in IMAGE_CREDIT_COST) {
    return IMAGE_CREDIT_COST[size as keyof typeof IMAGE_CREDIT_COST];
  }
  return IMAGE_CREDIT_COST.default;
}
