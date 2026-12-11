"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { cn } from "@/lib/utils";

const strengthLabels = ["Terlalu pendek", "Cukup", "Baik", "Kuat"];
const strengthColors = [
  "bg-red-400/70",
  "bg-amber-400/80",
  "bg-blue-400/80",
  "bg-emerald-400/90",
];

function friendlyError(message: string) {
  const normalized = message.toLowerCase();

  if (normalized.includes("already registered")) {
    return "Akun dengan email ini sudah ada. Coba masuk saja.";
  }
  if (normalized.includes("password should be")) {
    return "Gunakan kata sandi yang lebih kuat, minimal 8 karakter.";
  }
  if (normalized.includes("unable to validate email")) {
    return "Alamat email tersebut terlihat tidak valid.";
  }
  if (normalized.includes("signups not allowed")) {
    return "Pendaftaran dinonaktifkan di pengaturan proyek Supabase Anda.";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many")) {
    return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
  }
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
      setError("Harap setujui Syarat Layanan dan Kebijakan Privasi.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(
        "Supabase belum dikonfigurasi. Tambahkan URL proyek dan kunci publik ke .env.local, lalu jalankan ulang server.",
      );
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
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
        <p className="text-[11px] font-medium tracking-[0.16em] text-violet-soft/80 uppercase">
          Pengaturan email perlu diubah
        </p>
        <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.04em] text-ink">
          Akun dibuat, tapi butuh konfirmasi
        </h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
          Supabase proyek ini masih mewajibkan konfirmasi email, jadi akun belum bisa
          langsung dipakai masuk.
        </p>

        <div className="mt-7 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-5">
          <span className="flex size-11 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-400/10 text-amber-200">
            <MailCheck className="size-5" />
          </span>
          <p className="mt-3 text-[13px] font-medium text-ink">Agar bisa langsung masuk setelah daftar</p>
          <ol className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-muted">
            <li>1. Buka Supabase Dashboard → Authentication → Sign In / Providers → Email.</li>
            <li>2. Matikan opsi <span className="font-medium text-ink">Confirm email</span>.</li>
            <li>3. Simpan, lalu daftar lagi dengan email ini (atau hapus user uji di dashboard).</li>
          </ol>
          <p className="mt-3 text-[10.5px] leading-relaxed text-faint">
            Akun yang baru dibuat: <span className="font-medium text-ink">{confirmationEmail}</span>.
            Ini pengaturan proyek Supabase, bukan sesuatu yang bisa diubah dari kode aplikasi.
          </p>

          <div className="mt-5 space-y-2.5">
            <Link
              href="/login"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-b from-violet-500 to-violet-700 text-sm font-medium text-white shadow-[0_1px_0_0_rgba(255,255,255,0.18)_inset] transition-all hover:from-violet-400 hover:to-violet-600"
            >
              Ke halaman masuk
              <ArrowRight className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => setConfirmationEmail(null)}
              className="text-[11.5px] font-medium text-faint transition-colors hover:text-muted"
            >
              Gunakan email lain
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-[11px] font-medium tracking-[0.16em] text-violet-soft/80 uppercase">
        Mulai sekarang
      </p>
      <h1 className="mt-3 text-[30px] leading-tight font-semibold tracking-[-0.04em] text-ink">
        Buat ruang kerja Anda
      </h1>
      <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
        Gratis selamanya, dengan 2.000 kredit setiap 24 jam. Tanpa kartu kredit.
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

      <form onSubmit={handleSubmit} className="mt-7 space-y-4.5">
        <div className="space-y-2">
          <Label htmlFor="name">Nama lengkap</Label>
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint" />
            <Input
              id="name"
              name="name"
              autoComplete="name"
              placeholder="Nama Anda"
              required
              className="pl-10"
            />
          </div>
        </div>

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
              className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-faint transition-colors hover:text-ink"
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>

          {password ? (
            <div className="pt-1">
              <div className="flex gap-1">
                {Array.from({ length: 4 }).map((_, index) => (
                  <span
                    key={index}
                    className={cn(
                      "h-1 flex-1 rounded-full transition-colors",
                      index < score ? strengthColors[score - 1] : "bg-white/[0.08]",
                    )}
                  />
                ))}
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-[10px] text-faint">
                <Check className="size-2.5 text-emerald-300" />
                {strengthLabels[Math.max(0, score - 1)]}
              </p>
            </div>
          ) : null}
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-[12px] leading-relaxed text-muted">
          <input
            type="checkbox"
            name="terms"
            required
            className="mt-0.5 size-4 shrink-0 rounded border-white/20 bg-white/[0.05] accent-violet-600"
          />
          <span>
            Saya menyetujui{" "}
            <Link href="/help" className="text-ink underline underline-offset-2 hover:text-violet-soft">
              Syarat Layanan
            </Link>{" "}
            dan{" "}
            <Link href="/help" className="text-ink underline underline-offset-2 hover:text-violet-soft">
              Kebijakan Privasi
            </Link>
            .
          </span>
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
              Membuat akun
              <Loader2 className="size-4 animate-spin" />
            </>
          ) : (
            <>
              Buat akun gratis
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-muted">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-medium text-ink underline-offset-4 transition-colors hover:text-violet-soft hover:underline"
        >
          Masuk
        </Link>
      </p>

      <p className="mt-6 text-center text-[10.5px] leading-relaxed text-faint">
        Dengan membuat akun, Anda menyetujui kebijakan penggunaan yang wajar.
        Karya Anda tetap pribadi dan tidak dipakai untuk melatih model publik.
      </p>
    </div>
  );
}
