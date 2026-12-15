"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, Info, Loader2, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function friendlyError(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials")) {
    return "Email atau kata sandi salah. Coba lagi.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Email ini belum dikonfirmasi. Periksa kotak masuk Anda untuk tautan konfirmasi.";
  }
  if (normalized.includes("too many requests") || normalized.includes("rate limit")) {
    return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
  }
  return message;
}

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Layanan masuk belum dikonfigurasi. Coba lagi nanti.");
      return;
    }

    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (signInError) {
      setError(friendlyError(signInError.message));
      return;
    }

    const next = new URLSearchParams(window.location.search).get("next");
    const destination = next?.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    router.replace(destination);
    router.refresh();
  }

  return (
    <div>
      <p className="text-sm font-medium text-accent">Selamat datang kembali</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">Masuk ke SakuMind AI</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        Lanjutkan percakapan dan riwayat Anda.
      </p>

      {!isSupabaseConfigured ? (
        <div role="status" className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <Info className="mt-0.5 size-4 shrink-0" />
          Layanan autentikasi belum dikonfigurasi pada environment ini.
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Alamat email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint" />
            <Input id="email" name="email" type="email" autoComplete="email" placeholder="nama@email.com" required className="pl-10" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="password">Kata sandi</Label>
            <Link href="/help" className="text-sm text-accent hover:text-accent-ink">Butuh bantuan?</Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint" />
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              required
              className="pr-11 pl-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-faint hover:bg-surface-2 hover:text-ink"
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {error ? (
          <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? (<><span>Memproses</span><Loader2 className="size-4 animate-spin" /></>) : (<><span>Masuk</span><ArrowRight className="size-4" /></>)}
        </Button>
      </form>

      {notice ? (
        <div role="status" className="mt-4 flex items-start gap-2.5 rounded-lg border border-line bg-surface-2 p-3 text-sm text-muted">
          <Info className="mt-0.5 size-4 shrink-0" />
          {notice}
        </div>
      ) : null}

      <p className="mt-7 text-sm text-muted">
        Belum punya akun?{" "}
        <Link href="/register" className="font-medium text-accent hover:text-accent-ink">Buat akun</Link>
      </p>
    </div>
  );
}
