"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  CreditCard,
  Download,
  Mail,
  Monitor,
  Moon,
  Palette,
  Plus,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  User,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuthUser } from "@/components/auth/auth-user-provider";
import { useCredits } from "@/components/credits/credit-provider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type TabKey = "profile" | "appearance" | "notifications" | "billing";

const tabs = [
  { key: "profile" as const, label: "Profil", icon: User },
  { key: "appearance" as const, label: "Tampilan", icon: Palette },
  { key: "notifications" as const, label: "Notifikasi", icon: Bell },
  { key: "billing" as const, label: "Tagihan", icon: CreditCard },
];

const selectClass =
  "h-11 w-full appearance-none rounded-xl border border-white/10 bg-white/[0.035] px-3.5 text-sm text-ink outline-none transition-colors focus:border-violet/50";

const accentOptions = [
  { label: "Violet", value: "violet", className: "from-violet-400 to-violet-600" },
  { label: "Biru", value: "blue", className: "from-blue-400 to-blue-600" },
  { label: "Cyan", value: "cyan", className: "from-cyan-400 to-cyan-600" },
  { label: "Emerald", value: "emerald", className: "from-emerald-400 to-emerald-600" },
  { label: "Rose", value: "rose", className: "from-rose-400 to-rose-600" },
];

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase()).join("") || "SM";
}

function PanelHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-white/[0.06] p-5 sm:p-6">
      <h2 className="text-[15px] font-semibold tracking-tight text-ink">{title}</h2>
      <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{description}</p>
    </div>
  );
}

function Section({
  title,
  description,
  children,
  className,
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("p-5 sm:p-6", className)}>
      {title ? (
        <div className="mb-4">
          <h3 className="text-[12.5px] font-medium text-ink">{title}</h3>
          {description ? (
            <p className="mt-0.5 text-[10.5px] leading-relaxed text-faint">{description}</p>
          ) : null}
        </div>
      ) : null}
      {children}
    </div>
  );
}

export function SettingsTabs() {
  const { user } = useAuthUser();
  const { credits } = useCredits();
  const [tab, setTab] = useState<TabKey>("profile");
  const [profileDraft, setProfileDraft] = useState<{ name?: string; username?: string }>({});

  const profileName = profileDraft.name ?? (user.authenticated ? user.name : "");
  const profileUsername =
    profileDraft.username ?? (user.authenticated ? (user.email.split("@")[0] ?? "") : "");
  const profileEmail = user.authenticated ? user.email : "";
  const [saved, setSaved] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [accent, setAccent] = useState("violet");
  const [reduceMotion, setReduceMotion] = useState(false);
  const [billingNotice, setBillingNotice] = useState<string | null>(null);
  const [notifications, setNotifications] = useState({
    productEmail: true,
    productInApp: true,
    weekly: true,
    credits: true,
    drops: false,
    marketing: false,
  });

  function save() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  }

  function toggleNotification(key: keyof typeof notifications) {
    setNotifications((current) => ({ ...current, [key]: !current[key] }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[212px_minmax(0,1fr)]">
      <nav className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:flex-col lg:gap-1" aria-label="Bagian pengaturan">
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-[12px] font-medium transition-colors lg:w-full",
                active
                  ? "bg-white/[0.06] text-ink"
                  : "text-faint hover:bg-white/[0.03] hover:text-muted",
              )}
            >
              <item.icon className={cn("size-4", active ? "text-violet-soft" : "text-faint")} />
              {item.label}
              {item.key === "billing" ? (
                <span className="ml-auto hidden rounded border border-white/[0.08] px-1.5 py-0.5 font-mono text-[8px] text-faint lg:inline">
                  GRATIS
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="min-w-0 overflow-hidden rounded-2xl border border-white/[0.07] bg-surface/60">
        {tab === "profile" ? (
          <form onSubmit={handleSubmit}>
            <PanelHeading
              title="Profil"
              description="Beginilah Anda tampil di ruang kerja dan proyek bersama."
            />
            <Section>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <span className="flex size-16 shrink-0 items-center justify-center rounded-full border border-white/15 bg-linear-to-br from-violet/80 to-blue/60 text-xl font-semibold text-white shadow-[0_4px_16px_rgba(0,0,0,0.4)]">
                  {initials(profileName)}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button type="button" variant="secondary" size="sm">
                      Ganti foto
                    </Button>
                    <Button type="button" variant="ghost" size="sm">
                      Hapus
                    </Button>
                  </div>
                  <p className="mt-2 text-[9.5px] text-faint">
                    PNG, JPG, atau WebP. Maksimal 2 MB. Gambar persegi paling rapi.
                  </p>
                </div>
              </div>
            </Section>

            <Section className="border-t border-white/[0.06]">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="display-name">Nama tampilan</Label>
                  <Input
                    id="display-name"
                    value={profileName}
                    onChange={(event) =>
                      setProfileDraft((current) => ({ ...current, name: event.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">Nama pengguna</Label>
                  <Input
                    id="username"
                    value={profileUsername}
                    onChange={(event) =>
                      setProfileDraft((current) => ({ ...current, username: event.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-email">Alamat email</Label>
                  <Input
                    id="profile-email"
                    type="email"
                    value={profileEmail}
                    readOnly
                    className="text-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="job-title">Pekerjaan</Label>
                  <Input id="job-title" placeholder="Contoh: Desainer produk" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea id="bio" rows={3} placeholder="Satu baris tentang apa yang Anda kerjakan." />
                <p className="text-[9.5px] text-faint">
                  Ditampilkan di ruang kerja bersama. Buat singkat saja.
                </p>
              </div>
            </Section>

            <Section className="border-t border-white/[0.06]">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="language">Bahasa</Label>
                  <div className="relative">
                    <select id="language" defaultValue="id" className={cn(selectClass, "pr-9")}>
                      <option value="id">Bahasa Indonesia</option>
                      <option value="en">English</option>
                      <option value="ja">æ—¥æœ¬èªž</option>
                      <option value="es">EspaÃ±ol</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-faint" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">Zona waktu</Label>
                  <div className="relative">
                    <select
                      id="timezone"
                      defaultValue="asia-jakarta"
                      className={cn(selectClass, "pr-9")}
                    >
                      <option value="asia-jakarta">Asia/Jakarta (GMT+7)</option>
                      <option value="asia-singapore">Asia/Singapore (GMT+8)</option>
                      <option value="utc">UTC</option>
                      <option value="america-new-york">America/New York (GMT-5)</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-faint" />
                  </div>
                </div>
              </div>
            </Section>

            <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] bg-white/[0.015] p-4 sm:px-6">
              <span className="text-[9.5px] text-faint">
                {saved ? (
                  <span className="flex items-center gap-1 text-emerald-300">
                    <Check className="size-3" />
                    Tersimpan lokal
                  </span>
                ) : (
                  "Sinkronisasi profil belum aktif â€” perubahan hanya tersimpan di tab ini."
                )}
              </span>
              <Button type="submit" size="sm">
                Simpan perubahan
              </Button>
            </div>
          </form>
        ) : null}

        {tab === "appearance" ? (
          <form onSubmit={handleSubmit}>
            <PanelHeading
              title="Tampilan"
              description="Atur suasana SakuMind AI. Preferensi ini akan tersinkron antar perangkat nanti."
            />
            <Section title="Tema" description="SakuMind AI dirancang mengutamakan mode gelap.">
              <div className="grid gap-2.5 sm:grid-cols-3">
                {[
                  { key: "dark", label: "Gelap", icon: Moon, preview: "bg-[#0b0b11]" },
                  { key: "light", label: "Terang", icon: Sun, preview: "bg-[#f2f2f7]" },
                  { key: "system", label: "Sistem", icon: Monitor, preview: "bg-linear-to-br from-[#0b0b11] to-[#f2f2f7]" },
                ].map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setTheme(option.key)}
                    className={cn(
                      "rounded-xl border p-2.5 text-left transition-colors",
                      theme === option.key
                        ? "border-violet/40 bg-violet/[0.06]"
                        : "border-white/[0.08] bg-white/[0.02] hover:border-white/[0.15]",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-14 items-center justify-center rounded-lg border border-white/[0.08]",
                        option.preview,
                      )}
                    >
                      <option.icon
                        className={cn(
                          "size-4",
                          option.key === "light" ? "text-zinc-500" : "text-white/70",
                          option.key === "system" && "text-zinc-400",
                        )}
                      />
                    </span>
                    <span className="mt-2 flex items-center justify-between text-[11px] font-medium text-ink">
                      {option.label}
                      {theme === option.key ? (
                        <Check className="size-3 text-violet-soft" />
                      ) : null}
                    </span>
                  </button>
                ))}
              </div>
              <p className="mt-2.5 text-[9.5px] text-faint">
                Tema terang dan sistem masih berupa pratinjau visual sampai sistem
                tema lengkap tersedia.
              </p>
            </Section>

            <Section className="border-t border-white/[0.06]" title="Warna aksen">
              <div className="flex flex-wrap gap-2.5">
                {accentOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setAccent(option.value)}
                    aria-label={option.label}
                    aria-pressed={accent === option.value}
                    className={cn(
                      "relative flex size-9 items-center justify-center rounded-full border transition-transform hover:scale-105",
                      accent === option.value
                        ? "border-white/40 ring-2 ring-white/10"
                        : "border-white/10",
                    )}
                  >
                    <span
                      className={cn(
                        "size-6 rounded-full bg-linear-to-br",
                        option.className,
                      )}
                    />
                    {accent === option.value ? (
                      <Check className="absolute size-3 text-white drop-shadow" />
                    ) : null}
                  </button>
                ))}
                <span className="self-center text-[10px] text-faint">
                  Pratinjau aksen untuk saat ini
                </span>
              </div>
            </Section>

            <Section className="border-t border-white/[0.06]" title="Kerapatan">
              <div className="grid gap-2 sm:grid-cols-2">
                {["Nyaman", "Padat"].map((density, index) => (
                  <label
                    key={density}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3.5 py-3 text-[11.5px] text-muted"
                  >
                    {density}
                    <input
                      type="radio"
                      name="density"
                      defaultChecked={index === 0}
                      className="size-4 accent-violet-600"
                    />
                  </label>
                ))}
              </div>
            </Section>

            <Section className="border-t border-white/[0.06]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[12px] font-medium text-ink">Kurangi animasi</p>
                  <p className="mt-0.5 text-[10px] text-faint">
                    Minimalkan transisi dan animasi latar.
                  </p>
                </div>
                <Switch
                  checked={reduceMotion}
                  onCheckedChange={setReduceMotion}
                  aria-label="Kurangi animasi"
                />
              </div>
            </Section>

            <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] bg-white/[0.015] p-4 sm:px-6">
              <span className="text-[9.5px] text-faint">
                {saved ? (
                  <span className="flex items-center gap-1 text-emerald-300">
                    <Check className="size-3" />
                    Tersimpan lokal
                  </span>
                ) : (
                  "Preferensi tampilan hanya disimpan di status antarmuka."
                )}
              </span>
              <Button type="submit" size="sm">
                Simpan preferensi
              </Button>
            </div>
          </form>
        ) : null}

        {tab === "notifications" ? (
          <form onSubmit={handleSubmit}>
            <PanelHeading
              title="Notifikasi"
              description="Pilih apa yang sampai ke Anda, dan di mana. Tanpa gangguan secara bawaan."
            />
            <Section title="Pembaruan produk" description="Perubahan pada SakuMind AI dan ruang kerja Anda.">
              <div className="space-y-4">
                {[
                  {
                    key: "productEmail" as const,
                    icon: Mail,
                    title: "Pembaruan lewat email",
                    description: "Catatan produk sesekali dan kabar akun penting.",
                  },
                  {
                    key: "productInApp" as const,
                    icon: Bell,
                    title: "Notifikasi dalam aplikasi",
                    description: "Fitur baru dan aktivitas ruang kerja di SakuMind AI.",
                  },
                ].map((item) => (
                  <div key={item.key} className="flex items-start justify-between gap-4">
                    <div className="flex gap-2.5">
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-faint">
                        <item.icon className="size-3.5" />
                      </span>
                      <div>
                        <p className="text-[12px] font-medium text-ink">{item.title}</p>
                        <p className="mt-0.5 text-[10px] leading-relaxed text-faint">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications[item.key]}
                      onCheckedChange={() => toggleNotification(item.key)}
                      aria-label={item.title}
                    />
                  </div>
                ))}
              </div>
            </Section>

            <Section className="border-t border-white/[0.06]" title="Aktivitas">
              <div className="space-y-4">
                {[
                  {
                    key: "weekly" as const,
                    icon: Sparkles,
                    title: "Ringkasan mingguan",
                    description: "Rekap singkat tentang apa yang Anda buat dan apa yang menunggu.",
                  },
                  {
                    key: "credits" as const,
                    icon: Zap,
                    title: "Peringatan kredit dan penggunaan",
                    description: "Pemberitahuan saat Anda mencapai 80% kredit bulanan.",
                  },
                  {
                    key: "drops" as const,
                    icon: Download,
                    title: "Alat baru",
                    description: "Saat alat fokus baru bergabung ke perangkat alat.",
                  },
                ].map((item) => (
                  <div key={item.key} className="flex items-start justify-between gap-4">
                    <div className="flex gap-2.5">
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-faint">
                        <item.icon className="size-3.5" />
                      </span>
                      <div>
                        <p className="text-[12px] font-medium text-ink">{item.title}</p>
                        <p className="mt-0.5 text-[10px] leading-relaxed text-faint">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={notifications[item.key]}
                      onCheckedChange={() => toggleNotification(item.key)}
                      aria-label={item.title}
                    />
                  </div>
                ))}
              </div>
            </Section>

            <Section className="border-t border-white/[0.06]" title="Pemasaran">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-2.5">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-faint">
                    <Mail className="size-3.5" />
                  </span>
                  <div>
                    <p className="text-[12px] font-medium text-ink">Penawaran dan peluncuran</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-faint">
                      Email langka tentang paket baru atau penawaran terbatas.
                    </p>
                  </div>
                </div>
                <Switch
                  checked={notifications.marketing}
                  onCheckedChange={() => toggleNotification("marketing")}
                  aria-label="Email pemasaran"
                />
              </div>
            </Section>

            <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] bg-white/[0.015] p-4 sm:px-6">
              <span className="text-[9.5px] text-faint">
                {saved ? (
                  <span className="flex items-center gap-1 text-emerald-300">
                    <Check className="size-3" />
                    Tersimpan lokal
                  </span>
                ) : (
                  "Pengiriman notifikasi hadir bersama tahap backend."
                )}
              </span>
              <Button type="submit" size="sm">
                Simpan notifikasi
              </Button>
            </div>
          </form>
        ) : null}

        {tab === "billing" ? (
          <div>
            <PanelHeading
              title="Tagihan"
              description="Kelola paket, kredit, dan tagihan Anda. Tidak ada pembayaran yang diambil pada pratinjau ini."
            />

            <Section>
              <div className="relative overflow-hidden rounded-xl border border-violet/20 bg-linear-to-br from-violet/[0.12] via-surface to-blue/[0.05] p-4 sm:p-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-6 size-32 rounded-full bg-violet/20 blur-2xl"
                />
                <div className="relative flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-[11px] font-medium text-muted">Paket saat ini</p>
                      <Badge variant="default">Gratis</Badge>
                    </div>
                    <p className="mt-1.5 text-[20px] font-semibold tracking-tight text-ink">
                      Gratis
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-faint">
                      Berlaku tanpa batas waktu
                    </p>
                  </div>
                  <Link href="/upgrade" className="inline-flex h-9 items-center gap-2 rounded-xl bg-violet-600 px-3 text-[12px] font-medium text-white transition-colors hover:bg-violet-500">
                    <Sparkles className="size-3.5" />
                    Tingkatkan ke Pro
                  </Link>
                </div>

                <div className="relative mt-5 border-t border-white/[0.08] pt-4">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-muted">
                      {(credits?.balance ?? 0).toLocaleString("id-ID")} / {(credits?.monthlyAllowance ?? 2000).toLocaleString("id-ID")} kredit
                    </span>
                    <span className="font-mono text-faint">{credits?.planLabel ?? "Paket Gratis"}</span>
                  </div>
                  <Progress
                    value={credits ? Math.min(100, Math.max(0, (credits.balance / Math.max(1, credits.monthlyAllowance)) * 100)) : 0}
                    className="mt-2"
                    aria-label="Sisa kredit"
                  />
                  <p className="mt-2 text-[9.5px] text-faint">
                    Kredit terpakai periode ini (reset otomatis setiap 24 jam). Pemakaian dihitung di server berdasarkan penggunaan AI sebenarnya.
                  </p>
                </div>
              </div>
            </Section>

            <Section className="border-t border-white/[0.06]" title="Metode pembayaran">
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.1] bg-white/[0.015] px-4 py-7 text-center">
                <span className="flex size-9 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-faint">
                  <CreditCard className="size-4" />
                </span>
                <p className="mt-2.5 text-[11.5px] font-medium text-ink">Belum ada kartu</p>
                <p className="mt-0.5 max-w-xs text-[10px] text-faint">
                  Paket gratis tidak memerlukan metode pembayaran.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  onClick={() => setBillingNotice("Pembayaran akan terhubung setelah tahap AI dan basis data.")}
                >
                  <Plus className="size-3.5" />
                  Tambah metode pembayaran
                </Button>
              </div>
            </Section>

            <Section className="border-t border-white/[0.06]" title="Tagihan">
              <div className="flex items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.015] px-4 py-6 text-[10.5px] text-faint">
                Belum ada tagihan. Tagihan pertama akan muncul di sini setelah
                peningkatan paket.
              </div>
            </Section>

            <Section className="border-t border-white/[0.06]">
              <div className="flex flex-col gap-3 rounded-xl border border-red-500/15 bg-red-500/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-red-300">
                    <ShieldCheck className="size-3.5" />
                    Hapus akun
                  </p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-faint">
                    Hapus ruang kerja dan seluruh riwayat tersimpan secara permanen.
                    Tindakan ini tidak bisa dibatalkan.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => setBillingNotice("Penghapusan akun dinonaktifkan pada tahap fondasi.")}
                >
                  <Trash2 className="size-3.5" />
                  Hapus
                </Button>
              </div>
            </Section>

            {billingNotice ? (
              <div className="mx-5 mb-5 flex items-start gap-2 rounded-xl border border-violet/20 bg-violet/[0.07] p-3 text-[10.5px] leading-relaxed text-violet-soft sm:mx-6 sm:mb-6">
                <Sparkles className="mt-0.5 size-3 shrink-0" />
                {billingNotice}
              </div>
            ) : null}

            <div className="border-t border-white/[0.06] bg-white/[0.015] p-4 text-[9.5px] text-faint sm:px-6">
              Tagihan masih berupa antarmuka saja untuk saat ini. Stripe dan hak
              paket akan dihubungkan ke halaman ini nanti.
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}


