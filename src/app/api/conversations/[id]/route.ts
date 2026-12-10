import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: { message: "Supabase belum dikonfigurasi." } }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

  const { data: conversation, error } = await supabase
    .from("conversations")
    .select("id,title,kind,tool_id,model,created_at,updated_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !conversation) return NextResponse.json({ error: { message: "Percakapan tidak ditemukan." } }, { status: 404 });

  const { data: messages } = await supabase
    .from("messages")
    .select("id,role,content,metadata,created_at")
    .eq("conversation_id", id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(500);

  return NextResponse.json({ conversation, messages: messages ?? [] });
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: { message: "Supabase belum dikonfigurasi." } }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const title = typeof body.title === "string" ? body.title.trim().slice(0, 120) : undefined;
  if (!title) return NextResponse.json({ error: { message: "Judul tidak valid." } }, { status: 400 });

  const { data, error } = await supabase
    .from("conversations")
    .update({ title, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id,title,kind,tool_id,model,created_at,updated_at")
    .single();

  if (error || !data) return NextResponse.json({ error: { message: "Gagal memperbarui percakapan." } }, { status: 500 });
  return NextResponse.json({ conversation: data });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: { message: "Supabase belum dikonfigurasi." } }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

  const { error } = await supabase
    .from("conversations")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: { message: "Gagal menghapus percakapan." } }, { status: 500 });
  return NextResponse.json({ ok: true });
}
