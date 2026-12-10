import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ id: string }> };

function sanitizeMetadata(input: unknown): Record<string, unknown> {
  if (!input || typeof input !== "object") return {};
  const rec = input as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  // Keep only small, safe metadata. Never store base64 data URLs.
  for (const [key, value] of Object.entries(rec)) {
    if (["attachments", "model", "toolId", "toolLabel", "kind", "stopped", "imageUrl"].includes(key)) {
      if (key === "attachments" && Array.isArray(value)) {
        out.attachments = value.slice(0, 5).map((item) => {
          const a = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
          return {
            name: typeof a.name === "string" ? a.name.slice(0, 120) : "file",
            mimeType: typeof a.mimeType === "string" ? a.mimeType.slice(0, 80) : "",
            kind: typeof a.kind === "string" ? a.kind : undefined,
            // intentionally omit dataUrl/base64
          };
        });
      } else if (typeof value === "string") {
        // avoid storing large data urls
        if (value.startsWith("data:") && value.length > 500) continue;
        out[key] = value.slice(0, 2000);
      } else if (typeof value === "boolean" || typeof value === "number") {
        out[key] = value;
      }
    }
  }
  return out;
}

export async function POST(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ error: { message: "Supabase belum dikonfigurasi." } }, { status: 503 });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const role = body.role === "assistant" ? "assistant" : body.role === "user" ? "user" : null;
  const content = typeof body.content === "string" ? body.content : "";
  const metadata = sanitizeMetadata(body.metadata);

  if (!role) return NextResponse.json({ error: { message: "Role tidak valid." } }, { status: 400 });
  if (!content.trim() && role === "user") return NextResponse.json({ error: { message: "Konten kosong." } }, { status: 400 });
  if (!content.trim() && role === "assistant") return NextResponse.json({ error: { message: "Konten kosong." } }, { status: 400 });

  // Ensure conversation belongs to user
  const { data: conv } = await supabase
    .from("conversations")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();
  if (!conv) return NextResponse.json({ error: { message: "Percakapan tidak ditemukan." } }, { status: 404 });

  const { data, error } = await supabase
    .from("messages")
    .insert({ conversation_id: id, user_id: user.id, role, content: content.slice(0, 50000), metadata })
    .select("id,role,content,metadata,created_at")
    .single();

  if (error || !data) return NextResponse.json({ error: { message: "Gagal menyimpan pesan." } }, { status: 500 });

  await supabase
    .from("conversations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  return NextResponse.json({ message: data });
}
