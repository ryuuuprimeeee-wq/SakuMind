"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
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
    return "Email ini belum dikonfirmasi. Matikan opsi Confirm email di Supabase (Authentication → Providers → Email) agar akun bisa langsung masuk setelah daftar.";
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
      setError(
        "Supabase belum dikonfigurasi. Tambahkan URL proyek dan kunci publik ke .env.local, lalu jalankan ulang server.",
      );
      return;
    }

    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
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
      <p className="text-[11px] font-medium tracking-[0.16em] text-violet-soft/80 uppercase">
        Selamat datang kembali
      </p>
      <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.04em] text-ink">
        Masuk ke SakuMind AI
      </h1>
      <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
        Lanjutkan dari tempat Anda berhenti. Ruang kerja Anda menunggu.
      </p>

      {!isSupabaseConfigured ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3 text-[11.5px] leading-relaxed text-amber-200"
        >
          <Info className="mt-0.5 size-3.5 shrink-0" />
          Supabase belum dikonfigurasi. Tambahkan{" "}
          <code className="font-mono text-[10.5px]">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
          <code className="font-mono text-[10.5px]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> ke{" "}
          <code className="font-mono text-[10.5px]">.env.local</code>, lalu jalankan ulang
          server.
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Alamat email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="anda@email.com"
              required
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Kata sandi</Label>
            <Link
              href="/help"
              className="text-[11.5px] font-medium text-violet-soft/80 transition-colors hover:text-violet-soft"
            >
              Lupa kata sandi?
            </Link>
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
              className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-faint transition-colors hover:text-ink"
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-muted">
          <input
            type="checkbox"
            name="remember"
            className="size-4 rounded border-white/20 bg-white/[0.05] accent-violet-600"
          />
          Tetap masuk selama 30 hari
        </label>

        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-[11.5px] leading-relaxed text-red-200"
          >
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
            {error}
          </div>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? (
            <>
              Memproses masuk
              <Loader2 className="size-4 animate-spin" />
            </>
          ) : (
            <>
              Masuk
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>

      {notice ? (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-violet/20 bg-violet/[0.07] p-3 text-[11.5px] leading-relaxed text-violet-soft"
        >
          <Info className="mt-0.5 size-3.5 shrink-0" />
          {notice}
        </div>
      ) : null}

      <p className="mt-7 text-center text-[13px] text-muted">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-medium text-ink underline-offset-4 transition-colors hover:text-violet-soft hover:underline"
        >
          Buat akun
        </Link>
      </p>

      <div className="mt-8 flex items-center gap-3">
        <span className="h-px flex-1 bg-white/[0.07]" />
        <span className="text-[9.5px] tracking-[0.14em] text-faint uppercase">
          Aman sejak awal
        </span>
        <span className="h-px flex-1 bg-white/[0.07]" />
      </div>
      <p className="mt-4 text-center text-[10.5px] leading-relaxed text-faint">
        Dilindungi enkripsi saat dikirim dan disimpan. Kami tidak melatih model
        publik dengan karya Anda.
      </p>
    </div>
  );
}
