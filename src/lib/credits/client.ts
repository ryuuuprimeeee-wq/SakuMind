export type CreditSnapshot = {
  plan: string;
  planLabel: string;
  balance: number;
  monthlyAllowance: number;
  periodStart: string;
  periodEnd: string;
};

export type CreditTransactionItem = {
  id: string;
  type: "chat" | "image" | "reset" | "refund" | "adjustment";
  feature: string;
  model: string | null;
  amount: number;
  balance_before: number;
  balance_after: number;
  status: "pending" | "completed" | "failed" | "refunded";
  metadata: Record<string, unknown>;
  created_at: string;
};

export async function fetchCredits(): Promise<CreditSnapshot> {
  const response = await fetch("/api/credits", { cache: "no-store" });
  const payload = (await response.json().catch(() => null)) as
    | { credits?: CreditSnapshot; error?: { message?: string } }
    | null;

  if (!response.ok || !payload?.credits) {
    throw new Error(payload?.error?.message || "Gagal memuat kredit.");
  }

  return payload.credits;
}

export async function fetchCreditHistory(limit = 50): Promise<CreditTransactionItem[]> {
  const response = await fetch(`/api/credits/history?limit=${limit}`, { cache: "no-store" });
  const payload = (await response.json().catch(() => null)) as
    | { transactions?: CreditTransactionItem[]; error?: { message?: string } }
    | null;

  if (!response.ok || !payload?.transactions) {
    throw new Error(payload?.error?.message || "Gagal memuat riwayat kredit.");
  }

  return payload.transactions;
}
