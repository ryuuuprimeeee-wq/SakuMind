import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CreditServiceError, getOrCreateCreditAccount, listCreditTransactions } from "@/lib/credits/server";

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: { code: "not_configured", message: "Supabase belum dikonfigurasi." } },
      { status: 503 },
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: { code: "unauthorized", message: "Anda harus masuk untuk melihat riwayat kredit." } },
      { status: 401 },
    );
  }

  const url = new URL(request.url);
  const limitRaw = Number(url.searchParams.get("limit") ?? "50");
  const limit = Number.isFinite(limitRaw) ? Math.min(100, Math.max(1, Math.floor(limitRaw))) : 50;

  try {
    // Ensure account exists/reset is applied so balances are consistent.
    await getOrCreateCreditAccount(user.id);
    const transactions = await listCreditTransactions(user.id, limit);
    return NextResponse.json({ transactions });
  } catch (error) {
    if (error instanceof CreditServiceError) {
      const status = error.code === "not_configured" ? 503 : 500;
      return NextResponse.json({ error: { code: error.code, message: error.message } }, { status });
    }
    return NextResponse.json(
      { error: { code: "internal_error", message: "Gagal memuat riwayat kredit." } },
      { status: 500 },
    );
  }
}
