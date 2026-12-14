import { connection } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { getOrCreateCreditAccount } from "@/lib/credits/server";

export type DashboardStats = {
  conversations: number;
  userMessages: number;
  toolConversations: number;
  credits: {
    balance: number;
    allowance: number;
    used: number;
    periodEnd: string | null;
    planLabel: string;
  } | null;
  weekly: {
    days: Array<{ label: string; dateKey: string; credits: number }>;
    total: number;
    previousTotal: number;
    changePercent: number | null;
  };
  distribution: {
    chat: number;
    tools: number;
    other: number;
    chatPct: number;
    toolsPct: number;
    otherPct: number;
  };
  recentConversations: Array<{
    id: string;
    title: string;
    kind: "chat" | "tool";
    tool_id: string | null;
    updated_at: string;
  }>;
};

const TZ = "Asia/Jakarta";

function dateKeyJakarta(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value ?? "0000";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

function addDaysToDateKey(dateKey: string, deltaDays: number) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const base = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  return base.toISOString().slice(0, 10);
}

function dayLabelFromKey(dateKey: string) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("id-ID", { weekday: "short", timeZone: "UTC" }).format(date).replace(".", "");
}

function jakartaDateKeyToUtcStart(dateKey: string) {
  // Jakarta is UTC+7 with no DST. Start of local day in UTC is local midnight minus 7 hours.
  return new Date(`${dateKey}T00:00:00+07:00`);
}

function pct(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

export async function getDashboardStats(): Promise<DashboardStats> {
  await connection();
  const supabase = await createSupabaseServerClient();
  const empty: DashboardStats = {
    conversations: 0,
    userMessages: 0,
    toolConversations: 0,
    credits: null,
    weekly: { days: [], total: 0, previousTotal: 0, changePercent: null },
    distribution: { chat: 0, tools: 0, other: 0, chatPct: 0, toolsPct: 0, otherPct: 0 },
    recentConversations: [],
  };

  if (!supabase) return empty;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return empty;

  // Credits (ensure account exists if service role configured)
  let credits: DashboardStats["credits"] = null;
  try {
    const account = await getOrCreateCreditAccount(user.id);
    credits = {
      balance: account.balance,
      allowance: account.monthly_allowance,
      used: Math.max(0, account.monthly_allowance - account.balance),
      periodEnd: account.period_end,
      planLabel: account.plan === "free" ? "Paket Gratis" : account.plan,
    };
  } catch {
    // Fallback: read via RLS (no auto-create/reset if service role missing)
    const { data } = await supabase
      .from("user_credits")
      .select("balance,monthly_allowance,period_end,plan")
      .eq("user_id", user.id)
      .maybeSingle();
    if (data) {
      const allowance = Number(data.monthly_allowance ?? 2000);
      const balance = Number(data.balance ?? 0);
      credits = {
        balance,
        allowance,
        used: Math.max(0, allowance - balance),
        periodEnd: typeof data.period_end === "string" ? data.period_end : null,
        planLabel: data.plan === "free" ? "Paket Gratis" : String(data.plan ?? "Paket Gratis"),
      };
    }
  }

  const now = new Date();
  const todayKey = dateKeyJakarta(now);
  const rangeStartKey = addDaysToDateKey(todayKey, -13);
  const rangeStartUtc = jakartaDateKeyToUtcStart(rangeStartKey).toISOString();

  // Use admin client for credit_transactions when available to avoid RLS/policy drift
  // causing false-zero charts in production. User identity is still enforced by user_id filter.
  const admin = getSupabaseAdminClient();
  const txClient = admin ?? supabase;

  const [convCount, msgCount, toolConvCount, recentConvs, txs] = await Promise.all([
    supabase.from("conversations").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("messages").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("role", "user"),
    supabase.from("conversations").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("kind", "tool"),
    supabase
      .from("conversations")
      .select("id,title,kind,tool_id,updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(4),
    txClient
      .from("credit_transactions")
      .select("type,feature,amount,status,created_at")
      .eq("user_id", user.id)
      .gte("created_at", rangeStartUtc)
      .order("created_at", { ascending: true })
      .limit(2000),
  ]);

  if (txs.error) {
    console.error("[dashboard] credit_transactions query failed", { message: txs.error.message, code: txs.error.code, userId: user.id.slice(0, 8), rangeStartUtc });
  } else {
    console.info("[dashboard] credit_transactions loaded", { count: (txs.data ?? []).length, userId: user.id.slice(0, 8), rangeStartUtc, todayKey });
  }

  const conversations = convCount.count ?? 0;
  const userMessages = msgCount.count ?? 0;
  const toolConversations = toolConvCount.count ?? 0;
  const recentConversations = ((recentConvs.data ?? []) as Array<Record<string, unknown>>).map((r) => ({
    id: String(r.id),
    title: String(r.title ?? "Percakapan"),
    kind: (r.kind === "tool" ? "tool" : "chat") as "chat" | "tool",
    tool_id: typeof r.tool_id === "string" ? r.tool_id : null,
    updated_at: String(r.updated_at ?? ""),
  }));

  // Weekly usage (last 7 days including today) based on credit usage txs (chat/image/tool usage).
  // Include 'pending' too because reserve deducts balance immediately; stale pending (timeout-killed)
  // still represents attempted usage and keeps dashboard consistent with credit balance.
  const days: Array<{ label: string; dateKey: string; credits: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const key = addDaysToDateKey(todayKey, -i);
    days.push({ label: dayLabelFromKey(key), dateKey: key, credits: 0 });
  }
  const dayMap = new Map(days.map((d) => [d.dateKey, d]));

  let total = 0;
  let previousTotal = 0;
  let chatCredits = 0;
  let toolCredits = 0;
  let otherCredits = 0;

  const rows = (txs.data ?? []) as Array<Record<string, unknown>>;
  for (const row of rows) {
    const status = String(row.status ?? "");
    const type = String(row.type ?? "");
    const feature = String(row.feature ?? "");
    const amount = Number(row.amount ?? 0);
    const createdAt = new Date(String(row.created_at ?? ""));
    if (Number.isNaN(createdAt.getTime())) continue;
    if (status !== "completed" && status !== "pending") continue;
    // Only count actual usage (not reset/refund/adjustment credits-back)
    const isUsage = type === "chat" || type === "image" || (type === "adjustment" && amount > 0);
    if (!isUsage) continue;

    const key = dateKeyJakarta(createdAt);
    const day = dayMap.get(key);
    const inLast7 = Boolean(day);
    if (day) {
      day.credits += amount;
      total += amount;
    } else {
      // previous 7 days window (Asia/Jakarta calendar days)
      const today = todayKey;
      const prevStart = addDaysToDateKey(today, -13);
      const prevEnd = addDaysToDateKey(today, -7);
      if (key >= prevStart && key <= prevEnd) previousTotal += amount;
    }

    // Distribution uses same period as chart (last 7 days)
    if (!inLast7) continue;
    if (type === "image") {
      otherCredits += amount;
    } else if (feature.startsWith("tool_")) {
      toolCredits += amount;
    } else if (feature === "chat" || feature === "chat_vision" || feature === "chat_document") {
      chatCredits += amount;
    } else {
      // Unknown/legacy usage category: count as Chat only when type is chat, otherwise Lainnya.
      if (type === "chat") chatCredits += amount;
      else otherCredits += amount;
    }
  }

  const changePercent = previousTotal > 0 ? Math.round(((total - previousTotal) / previousTotal) * 100) : null;
  const distTotal = chatCredits + toolCredits + otherCredits;
  let chatPct = pct(chatCredits, distTotal);
  let toolsPct = pct(toolCredits, distTotal);
  let otherPct = pct(otherCredits, distTotal);
  // normalize rounding so total is exactly 100 when there is usage
  const sumPct = chatPct + toolsPct + otherPct;
  if (distTotal > 0 && sumPct !== 100) {
    const diff = 100 - sumPct;
    // add remainder to the largest bucket
    const buckets = [
      { key: "chat", v: chatCredits },
      { key: "tools", v: toolCredits },
      { key: "other", v: otherCredits },
    ].sort((a, b) => b.v - a.v);
    const target = buckets[0]?.key;
    if (target === "chat") chatPct += diff;
    else if (target === "tools") toolsPct += diff;
    else otherPct += diff;
  }

  return {
    conversations,
    userMessages,
    toolConversations,
    credits,
    weekly: { days, total, previousTotal, changePercent },
    distribution: { chat: chatCredits, tools: toolCredits, other: otherCredits, chatPct, toolsPct, otherPct },
    recentConversations,
  };
}
