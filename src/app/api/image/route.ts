import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  CreditServiceError,
  finalizeCreditUsage,
  getOrCreateCreditAccount,
  refundCreditReservation,
  reserveCredits,
} from "@/lib/credits/server";
import { getImageCreditCost } from "@/lib/credits/costs";

export const maxDuration = 60;

type ImageSize = "1024x1024" | "1024x1792" | "1792x1024";

function normalizeSize(value: unknown): ImageSize {
  if (value === "1024x1792" || value === "1792x1024" || value === "1024x1024") return value;
  return "1024x1024";
}

export async function POST(request: Request) {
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
      { error: { code: "unauthorized", message: "Anda harus masuk untuk membuat gambar." } },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: { code: "invalid_request", message: "Format permintaan tidak valid." } },
      { status: 400 },
    );
  }

  const record = (body ?? {}) as Record<string, unknown>;
  const prompt = typeof record.prompt === "string" ? record.prompt.trim() : "";
  const size = normalizeSize(record.size);

  if (!prompt) {
    return NextResponse.json(
      { error: { code: "empty_prompt", message: "Deskripsi gambar tidak boleh kosong." } },
      { status: 400 },
    );
  }
  if (prompt.length > 2000) {
    return NextResponse.json(
      { error: { code: "prompt_too_long", message: "Deskripsi gambar terlalu panjang (maks. 2000 karakter)." } },
      { status: 400 },
    );
  }

  const baseUrl = (process.env.NINEROUTER_API_URL ?? "http://localhost:20128/v1").replace(/\/+$/, "");
  const apiKey = process.env.NINEROUTER_API_KEY?.trim() ?? "";
  const imageModel = process.env.NINEROUTER_IMAGE_MODEL?.trim() || "gpt-image-1";

  if (!apiKey) {
    return NextResponse.json(
      {
        error: {
          code: "not_configured",
          message: "Layanan AI belum dikonfigurasi di server. Tambahkan NINEROUTER_API_KEY.",
        },
      },
      { status: 503 },
    );
  }

  const cost = getImageCreditCost(size);
  let transactionId: string | null = null;

  try {
    const account = await getOrCreateCreditAccount(user.id);
    if (account.balance < cost) {
      return NextResponse.json(
        {
          error: {
            code: "insufficient_credits",
            message: `Kredit Anda tidak cukup untuk membuat gambar. Dibutuhkan ${cost} kredit, saldo Anda ${account.balance} kredit.`,
          },
        },
        { status: 402 },
      );
    }

    const reserved = await reserveCredits({
      userId: user.id,
      amount: cost,
      type: "image",
      feature: "image_generation",
      model: imageModel,
      metadata: { size, prompt_length: prompt.length },
    });
    transactionId = reserved.transactionId;
  } catch (error) {
    if (error instanceof CreditServiceError) {
      const status =
        error.code === "insufficient_credits" ? 402 : error.code === "not_configured" ? 503 : 500;
      return NextResponse.json({ error: { code: error.code, message: error.message } }, { status });
    }
    return NextResponse.json(
      { error: { code: "credit_error", message: "Gagal memeriksa kredit." } },
      { status: 500 },
    );
  }

  try {
    const upstream = await fetch(`${baseUrl}/images/generations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: imageModel,
        prompt,
        size,
        n: 1,
      }),
    });

    const raw = await upstream.text();
    let payload: Record<string, unknown> | null = null;
    try {
      payload = raw ? (JSON.parse(raw) as Record<string, unknown>) : null;
    } catch {
      payload = null;
    }

    if (!upstream.ok) {
      await refundCreditReservation({ transactionId, userId: user.id, reason: "image_provider_error" }).catch(() => {});
      const message =
        (payload?.error as Record<string, unknown> | undefined)?.message;
      const providerMessage = typeof message === "string" ? message : "";
      const lower = providerMessage.toLowerCase();

      if (upstream.status === 404 || lower.includes("not found") || lower.includes("not supported") || lower.includes("model_not_found")) {
        return NextResponse.json(
          {
            error: {
              code: "image_not_supported",
              message:
                "Provider AI yang terhubung belum mendukung pembuatan gambar pada endpoint/model ini. Set NINEROUTER_IMAGE_MODEL ke model image generation yang tersedia di 9Router/provider Anda.",
            },
          },
          { status: 501 },
        );
      }

      return NextResponse.json(
        {
          error: {
            code: "image_failed",
            message: providerMessage || "Gagal membuat gambar. Coba lagi atau gunakan prompt lain.",
          },
        },
        { status: upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502 },
      );
    }

    const data = Array.isArray(payload?.data) ? (payload!.data as Array<Record<string, unknown>>) : [];
    const first = data[0] ?? null;
    const url = first && typeof first.url === "string" ? first.url : null;
    const b64 = first && typeof first.b64_json === "string" ? first.b64_json : null;
    const revisedPrompt = first && typeof first.revised_prompt === "string" ? first.revised_prompt : null;

    if (!url && !b64) {
      await refundCreditReservation({ transactionId, userId: user.id, reason: "image_empty_response" }).catch(() => {});
      return NextResponse.json(
        {
          error: {
            code: "image_empty_response",
            message: "Provider tidak mengembalikan gambar. Pastikan model image generation sudah benar.",
          },
        },
        { status: 502 },
      );
    }

    const finalized = await finalizeCreditUsage({
      transactionId,
      userId: user.id,
      actualAmount: cost,
      model: imageModel,
      metadata: { size, has_url: Boolean(url), has_b64: Boolean(b64) },
    }).catch(() => null);

    return NextResponse.json({
      image: {
        url,
        b64_json: b64,
        revised_prompt: revisedPrompt,
        size,
        model: imageModel,
      },
      credits: finalized
        ? { balance: finalized.balance, charged: finalized.charged, refunded: finalized.refunded }
        : null,
    });
  } catch (error) {
    if (transactionId) {
      await refundCreditReservation({ transactionId, userId: user.id, reason: "image_request_failed" }).catch(() => {});
    }
    if (error instanceof CreditServiceError) {
      return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: 500 });
    }
    return NextResponse.json(
      { error: { code: "image_failed", message: "Gagal menghubungi layanan pembuatan gambar." } },
      { status: 502 },
    );
  }
}
