import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CreditServiceError, getOrCreateCreditAccount } from "@/lib/credits/server";

export async function GET() {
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
      { error: { code: "unauthorized", message: "Anda harus masuk untuk melihat kredit." } },
      { status: 401 },
    );
  }

  try {
    const account = await getOrCreateCreditAccount(user.id);
    return NextResponse.json({
      credits: {
        plan: account.plan,
        planLabel: account.plan === "free" ? "Paket Gratis" : account.plan,
        balance: account.balance,
        monthlyAllowance: account.monthly_allowance,
        periodStart: account.period_start,
        periodEnd: account.period_end,
      },
    });
  } catch (error) {
    if (error instanceof CreditServiceError) {
      const status = error.code === "not_configured" ? 503 : 500;
      return NextResponse.json({ error: { code: error.code, message: error.message } }, { status });
    }
    return NextResponse.json(
      { error: { code: "internal_error", message: "Gagal memuat kredit." } },
      { status: 500 },
    );
  }
}
