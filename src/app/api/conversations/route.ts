import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: { message: "Supabase belum dikonfigurasi." } }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

  const { data, error } = await supabase
    .from("conversations")
    .select("id,title,kind,tool_id,model,created_at,updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(100);

  if (error) return NextResponse.json({ error: { message: "Gagal memuat riwayat." } }, { status: 500 });
  return NextResponse.json({ conversations: data ?? [] });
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
