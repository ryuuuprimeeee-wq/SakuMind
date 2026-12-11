import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: { message: "Supabase belum dikonfigurasi." } }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

  const url = new URL(request.url);
  const kind = url.searchParams.get("kind");
  let query = supabase
    .from("conversations")
    .select("id,title,kind,tool_id,model,created_at,updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(100);
  if (kind === "chat" || kind === "tool") {
    query = query.eq("kind", kind);
  }

  const { data, error } = await query;

  if (error) {
    console.error("[conversations] list failed", error.message, error.code);
    const hint = error.code === "42P01"
      ? "Tabel percakapan belum ada. Jalankan migration supabase/migrations/20260510_chat_history.sql di Supabase SQL Editor."
      : "Gagal memuat riwayat.";
    return NextResponse.json({ error: { message: hint, detail: error.message } }, { status: 500 });
  }

  const conversations = data ?? [];
  const ids = conversations.map((c) => c.id);
  const lastByConv = new Map<string, { content: string; role: string; created_at: string }>();

  if (ids.length > 0) {
    const { data: msgs } = await supabase
      .from("messages")
      .select("conversation_id,content,role,created_at")
      .eq("user_id", user.id)
      .in("conversation_id", ids)
      .order("created_at", { ascending: false })
      .limit(500);

    for (const m of msgs ?? []) {
      const row = m as { conversation_id: string; content: string; role: string; created_at: string };
      if (!lastByConv.has(row.conversation_id)) {
        lastByConv.set(row.conversation_id, { content: String(row.content ?? ""), role: String(row.role ?? ""), created_at: String(row.created_at ?? "") });
      }
    }
  }

  const enriched = conversations.map((c) => {
    const last = lastByConv.get(c.id as string);
    return {
      ...c,
      last_message: last ? (last.content.length > 140 ? last.content.slice(0, 140) + "..." : last.content) : "",
      last_message_role: last?.role ?? null,
    };
  });

  return NextResponse.json({ conversations: enriched });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: { message: "Supabase belum dikonfigurasi." } }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const title = typeof body.title === "string" && body.title.trim() ? body.title.trim().slice(0, 120) : "Percakapan baru";
  const kind = body.kind === "tool" ? "tool" : "chat";
  const toolId = typeof body.tool_id === "string" ? body.tool_id.slice(0, 60) : null;
  const model = typeof body.model === "string" ? body.model.slice(0, 120) : null;

  const { data, error } = await supabase
    .from("conversations")
    .insert({ user_id: user.id, title, kind, tool_id: toolId, model })
    .select("id,title,kind,tool_id,model,created_at,updated_at")
    .single();

  if (error || !data) return NextResponse.json({ error: { message: "Gagal membuat percakapan." } }, { status: 500 });
  return NextResponse.json({ conversation: data });
}

