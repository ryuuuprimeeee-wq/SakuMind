"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AlertCircle, ArrowRight, Check, Eye, EyeOff, Info, Loader2, Lock, Mail, MailCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

const strengthLabels = ["Terlalu pendek", "Cukup", "Baik", "Kuat"];
const strengthColors = ["bg-red-400", "bg-amber-400", "bg-sky-500", "bg-emerald-500"];

function friendlyError(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("already registered")) return "Akun dengan email ini sudah ada. Coba masuk.";
  if (normalized.includes("password should be")) return "Gunakan kata sandi yang lebih kuat, minimal 8 karakter.";
  if (normalized.includes("unable to validate email")) return "Alamat email tersebut terlihat tidak valid.";
  if (normalized.includes("signups not allowed")) return "Pendaftaran sedang tidak tersedia.";
  if (normalized.includes("rate limit") || normalized.includes("too many")) return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
  return message;
}

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);

  const score = useMemo(() => {
    if (!password) return 0;
    const checks = [
      password.length >= 8,
      /[A-Z]/.test(password) && /[a-z]/.test(password),
      /[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password),
      password.length >= 12,
    ];
    return Math.min(4, checks.filter(Boolean).length);
  }, [password]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const terms = formData.get("terms");
    if (!terms) {
      setError("Harap setujui Ketentuan Layanan dan Kebijakan Privasi.");
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Layanan pendaftaran belum dikonfigurasi. Coba lagi nanti.");
      return;
    }
    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    setLoading(false);
    if (signUpError) {
      setError(friendlyError(signUpError.message));
      return;
    }
    if (data.session) {
      router.replace("/dashboard");
      router.refresh();
      return;
    }
    setConfirmationEmail(email);
  }

  if (confirmationEmail) {
    return (
      <div>
        <p className="text-sm font-medium text-accent">Konfirmasi email</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">Periksa email Anda</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Kami mengirim tautan konfirmasi ke <span className="font-medium text-ink">{confirmationEmail}</span>. Buka email tersebut untuk mengaktifkan akun.
        </p>
        <div className="mt-7 rounded-lg border border-line bg-surface p-5">
          <span className="flex size-10 items-center justify-center rounded-lg bg-surface-2 text-accent">
            <MailCheck className="size-5" />
          </span>
          <p className="mt-4 text-sm leading-6 text-muted">Jika email tidak ditemukan, periksa folder spam. Setelah konfirmasi, Anda bisa masuk.</p>
          <div className="mt-5 flex flex-col gap-3">
            <Link href="/login" className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white hover:bg-accent-ink">
              Ke halaman masuk
              <ArrowRight className="size-4" />
            </Link>
            <button type="button" onClick={() => setConfirmationEmail(null)} className="text-sm text-muted hover:text-ink">
              Gunakan email lain
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm font-medium text-accent">Mulai gratis</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">Buat akun SakuMind AI</h1>
      <p className="mt-2 text-sm leading-6 text-muted">Gratis. Tanpa kartu kredit. 2.000 kredit setiap 24 jam.</p>

      {!isSupabaseConfigured ? (
        <div role="status" className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <Info className="mt-0.5 size-4 shrink-0" />
          Layanan pendaftaran belum dikonfigurasi pada environment ini.
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nama lengkap</Label>
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint" />
            <Input id="name" name="name" autoComplete="name" placeholder="Nama Anda" required className="pl-10" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Alamat email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint" />
            <Input id="email" name="email" type="email" autoComplete="email" placeholder="nama@email.com" required className="pl-10" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Kata sandi</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint" />
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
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
          {password ? (
            <div className="pt-1">
              <div className="flex gap-1" aria-hidden="true">
                {Array.from({ length: 4 }).map((_, index) => (
                  <span key={index} className={cn("h-1 flex-1 rounded-full", index < score ? strengthColors[score - 1] : "bg-[#e7e5e0]")} />
                ))}
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted">
                <Check className="size-3 text-emerald-600" />
                Kekuatan kata sandi: {strengthLabels[Math.max(0, score - 1)]}
              </p>
            </div>
          ) : null}
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-sm leading-6 text-muted">
          <input type="checkbox" name="terms" required className="mt-1 size-4 shrink-0 rounded border-line-strong accent-[#0f766e]" />
          <span>
            Saya menyetujui{" "}
            <Link href="/terms" className="text-accent underline-offset-4 hover:underline">Ketentuan Layanan</Link>{" "}
            dan{" "}
            <Link href="/privacy" className="text-accent underline-offset-4 hover:underline">Kebijakan Privasi</Link>.
          </span>
        </label>

        {error ? (
          <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? (<><span>Membuat akun</span><Loader2 className="size-4 animate-spin" /></>) : (<><span>Buat akun gratis</span><ArrowRight className="size-4" /></>)}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        Sudah punya akun? <Link href="/login" className="font-medium text-accent hover:text-accent-ink">Masuk</Link>
      </p>
    </div>
  );
}
