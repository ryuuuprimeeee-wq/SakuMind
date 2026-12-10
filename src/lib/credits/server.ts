import type { SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export type CreditAccount = {
  user_id: string;
  plan: string;
  balance: number;
  monthly_allowance: number;
  period_start: string;
  period_end: string;
};

export type CreditTransaction = {
  id: string;
  user_id: string;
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

function requireAdmin(): SupabaseClient {
  const admin = getSupabaseAdminClient();
  if (!admin) {
    throw new CreditServiceError(
      "not_configured",
      "Layanan kredit belum dikonfigurasi di server. Tambahkan SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  return admin;
}

export class CreditServiceError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "CreditServiceError";
    this.code = code;
  }
}

function normalizeAccount(row: Record<string, unknown>): CreditAccount {
  return {
    user_id: String(row.user_id),
    plan: String(row.plan ?? "free"),
    balance: Number(row.balance ?? 0),
    monthly_allowance: Number(row.monthly_allowance ?? 2000),
    period_start: String(row.period_start),
    period_end: String(row.period_end),
  };
}

export async function getOrCreateCreditAccount(userId: string): Promise<CreditAccount> {
  const admin = requireAdmin();
  const { data, error } = await admin.rpc("ensure_user_credits", { p_user_id: userId });

  if (error || !data) {
    throw new CreditServiceError(
      "credit_account_error",
      error?.message?.includes("INSUFFICIENT_CREDITS")
        ? "Kredit tidak cukup."
        : "Gagal memuat akun kredit. Pastikan migration kredit sudah dijalankan di Supabase.",
    );
  }

  // RPC returns a row (object) for table-returning function in some cases; handle both.
  const row = Array.isArray(data) ? data[0] : data;
  if (!row || typeof row !== "object") {
    throw new CreditServiceError("credit_account_error", "Data akun kredit tidak valid.");
  }
  return normalizeAccount(row as Record<string, unknown>);
}

export async function reserveCredits(args: {
  userId: string;
  amount: number;
  type: "chat" | "image";
  feature: string;
  model?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<{ transactionId: string; balanceBefore: number; balanceAfter: number; periodEnd: string }> {
  const admin = requireAdmin();
  const { data, error } = await admin.rpc("reserve_credits", {
    p_user_id: args.userId,
    p_amount: args.amount,
    p_type: args.type,
    p_feature: args.feature,
    p_model: args.model ?? null,
    p_metadata: args.metadata ?? {},
  });

  if (error) {
    const message = error.message ?? "";
    if (message.includes("INSUFFICIENT_CREDITS")) {
      throw new CreditServiceError("insufficient_credits", "Kredit Anda tidak cukup untuk permintaan ini.");
    }
    throw new CreditServiceError("reserve_failed", "Gagal memproses kredit. Coba lagi.");
  }

  const row = Array.isArray(data) ? data[0] : data;
  const record = (row ?? {}) as Record<string, unknown>;
  return {
    transactionId: String(record.transaction_id),
    balanceBefore: Number(record.balance_before ?? 0),
    balanceAfter: Number(record.balance_after ?? 0),
    periodEnd: String(record.period_end ?? ""),
  };
}

export async function finalizeCreditUsage(args: {
  transactionId: string;
  userId: string;
  actualAmount: number;
  model?: string | null;
  promptTokens?: number | null;
  completionTokens?: number | null;
  totalTokens?: number | null;
  metadata?: Record<string, unknown>;
}): Promise<{ balance: number; charged: number; refunded: number }> {
  const admin = requireAdmin();
  const { data, error } = await admin.rpc("finalize_credit_usage", {
    p_transaction_id: args.transactionId,
    p_user_id: args.userId,
    p_actual_amount: args.actualAmount,
    p_model: args.model ?? null,
    p_prompt_tokens: args.promptTokens ?? null,
    p_completion_tokens: args.completionTokens ?? null,
    p_total_tokens: args.totalTokens ?? null,
    p_metadata: args.metadata ?? {},
  });

  if (error) {
    throw new CreditServiceError("finalize_failed", "Gagal menyelesaikan pencatatan kredit.");
  }

  const row = Array.isArray(data) ? data[0] : data;
  const record = (row ?? {}) as Record<string, unknown>;
  return {
    balance: Number(record.balance ?? 0),
    charged: Number(record.charged ?? 0),
    refunded: Number(record.refunded ?? 0),
  };
}

export async function refundCreditReservation(args: {
  transactionId: string;
  userId: string;
  reason?: string;
}): Promise<{ balance: number; refunded: number }> {
  const admin = requireAdmin();
  const { data, error } = await admin.rpc("refund_credit_reservation", {
    p_transaction_id: args.transactionId,
    p_user_id: args.userId,
    p_reason: args.reason ?? "failed",
  });

  if (error) {
    throw new CreditServiceError("refund_failed", "Gagal mengembalikan kredit yang direservasi.");
  }

  const row = Array.isArray(data) ? data[0] : data;
  const record = (row ?? {}) as Record<string, unknown>;
  return {
    balance: Number(record.balance ?? 0),
    refunded: Number(record.refunded ?? 0),
  };
}

export async function listCreditTransactions(userId: string, limit = 50): Promise<CreditTransaction[]> {
  const admin = requireAdmin();
  const { data, error } = await admin
    .from("credit_transactions")
    .select("id,user_id,type,feature,model,amount,balance_before,balance_after,status,metadata,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    throw new CreditServiceError("history_failed", "Gagal memuat riwayat kredit.");
  }

  return data.map((row) => ({
    id: String(row.id),
    user_id: String(row.user_id),
    type: row.type as CreditTransaction["type"],
    feature: String(row.feature),
    model: row.model ? String(row.model) : null,
    amount: Number(row.amount ?? 0),
    balance_before: Number(row.balance_before ?? 0),
    balance_after: Number(row.balance_after ?? 0),
    status: row.status as CreditTransaction["status"],
    metadata: (row.metadata ?? {}) as Record<string, unknown>,
    created_at: String(row.created_at),
  }));
}
