# SakuMind AI

> **Asisten AI untuk Semua.**

Ruang kerja AI premium bergaya gelap yang dibangun dengan Next.js, TypeScript, Tailwind CSS, Supabase Auth, dan ikon Lucide. Kerangka antarmuka sudah lengkap dan register/login sudah terhubung ke proyek Supabase nyata; fitur AI masih berjalan dalam mode pratinjau.

Dikembangkan oleh **Syahrul Ramadhan**.

---

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 |
| Font | Geist Sans + Geist Mono (self-hosted via `geist`) |
| Icons | Lucide React |
| Backend | Supabase Auth + `@supabase/ssr` (session cookies) |
| UI utilities | CVA, clsx, tailwind-merge |

---

## Menjalankan project

```bash
cd C:\Users\DELL\sakuai-v2
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Production check:

```bash
npm run build
npm start
```

Lint:

```bash
npm run lint
```

> Node.js 20.9+ diperlukan (Next.js 16). Project ini dikembangkan dengan Node 26.

### Environment (wajib untuk login)

Salin `.env.example` menjadi `.env.local`, lalu isi dua nilai dari Supabase Dashboard → **Project Settings → API**:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...   # anon/public key, bukan service_role
```

### Setup Supabase (sekali saja)

1. **Jalankan schema** — buka Supabase Dashboard → **SQL Editor**, tempel isi `supabase/schema.sql`, lalu Run. File ini membuat tabel `profiles`, RLS, dan trigger yang otomatis membuat profil setiap user baru.
2. **Redirect URL** — buka **Authentication → URL Configuration**, tambahkan:
   - Site URL: `http://localhost:3000`
   - Redirect URL: `http://localhost:3000/auth/callback`
3. **Konfirmasi email** — di **Authentication → Sign In / Providers → Email**, jika *Confirm email* aktif (default), user harus klik link di inbox sebelum bisa login. Untuk testing cepat, matikan sementara opsi tersebut.
4. Restart `npm run dev` setelah mengubah `.env.local`.

Tanpa env tersebut, aplikasi tetap bisa dibuka tetapi register/login menampilkan pesan bahwa Supabase belum dikonfigurasi.

### Setup AI (9Router)

Chat dan alat AI memakai gateway **9Router** yang berjalan lokal (OpenAI-compatible), bukan API key di browser.

1. Jalankan gateway: `9router` (default `http://localhost:20128`).
2. Salin API key gateway ke `.env.local` sebagai variabel **server-only** (tanpa prefix `NEXT_PUBLIC_`):

```env
NINEROUTER_API_URL=http://localhost:20128/v1
NINEROUTER_API_KEY=sk-...              # kunci dari dashboard 9Router
NINEROUTER_MODEL=oc/nemotron-3.5-lightning-free
NINEROUTER_FALLBACK_MODELS=oc/flint-40b-free,oc/subq-savant-1.4-free,oc/muse-ember-1.1-free
```

3. Restart `npm run dev`.

Browser hanya memanggil route internal `POST /api/chat`; API key tidak pernah dikirim ke klien. Route menyusun system prompt, membatasi riwayat (maks. 16 giliran / ±24.000 karakter), lalu meneruskan stream ke klien. Jika model utama kena limit atau tidak tersedia, route mencoba model fallback berikutnya secara berurutan dan, jika semuanya gagal, mengembalikan pesan error yang jelas tanpa jawaban palsu.

> Status provider dapat berubah: model gratis 9Router memiliki batas pemakaian, dan model langganan dapat habis kuota. Aplikasi menampilkan `rate_limit` / `provider_unavailable` secara jujur, bukan jawaban template.


---

## Halaman

| Route | Deskripsi |
| --- | --- |
| `/` | Landing page — hero, audiens, fitur, alat, alur kerja, harga, FAQ, CTA |
| `/login` | Login nyata via Supabase (email + kata sandi) |
| `/register` | Register nyata via Supabase, konfirmasi email, pengukur kekuatan kata sandi |
| `/dashboard` | Ringkasan: statistik, grafik penggunaan, paket, percakapan terbaru, aksi cepat, alat |
| `/chat` | Ruang kerja AI Chat: rel percakapan, thread, pemilih model, komposer, panel konteks |
| `/tools` | Penjelajah alat AI: pencarian, kategori, 8 alat, panel kerja dengan hasil AI asli |
| `/history` | Linimasa dengan filter, pencarian, sematkan, dan ekspor JSON |
| `/settings` | Profil, Tampilan, Notifikasi, Tagihan |
| `/profile` | Profil Saya — data akun dari sesi Supabase |
| `/about` | Tentang Kami — misi, audiens, nilai, dan identitas pembuat |
| `/help` | Pusat Bantuan — panduan singkat dan pertanyaan umum |
| `/404` | Halaman not-found kustom |

Semua route `/dashboard`, `/chat`, `/tools`, `/history`, `/settings`, dan `/profile` dilindungi: user yang belum login diarahkan ke `/login?next=...`, dan user yang sudah login tidak bisa membuka `/login` atau `/register`.

### Yang sudah berfungsi

- **Auth nyata:** register (`signUp`), login (`signInWithPassword`), logout, session cookie via `@supabase/ssr`, refresh token di proxy, dan route protection.
- **Profil otomatis:** trigger database membuat baris `profiles` setiap user baru.
- Nama/email asli user tampil di sidebar, topbar, dashboard, chat, dan settings.
- Navigasi sidebar desktop + drawer mobile + bottom tab bar.
- **Navbar berfungsi:** pencarian global (halaman, alat, percakapan), panel notifikasi berbasis data sesi/akun nyata, tautan pusat bantuan, dan menu avatar (Profil Saya, Pengaturan, Tentang Kami, paket, keluar).
- Chat AI nyata: streaming dari 9Router lewat `POST /api/chat`, jawaban mengikuti konteks percakapan, indikator menunggu/menulis, tombol kirim/stop, Enter untuk kirim, Shift+Enter untuk baris baru, salin, ulangi (regenerate), dan pesan error yang jelas. Pesan pengguna tidak dihapus saat request gagal.
- Setiap percakapan punya id sendiri di memori, sehingga konteks antarpercakapan tidak tercampur.
- Tools AI nyata: AI Writer, AI Document, AI Translator, AI Learning, dan lainnya memanggil model yang sama, menampilkan hasil streaming, tombol salin/stop, serta pesan error.
- History: filter Semua/Chat/Alat/Disematkan, pencarian, sematkan/lepas, ekspor JSON (masih data contoh, belum tersimpan ke database).
- Settings: tab, form, switch, pilihan tema/aksen, notifikasi, status tersimpan lokal (UI).
- Export/unduh riwayat berjalan nyata di browser.

> **Belum diintegrasikan:** penyimpanan percakapan/tool output ke database, sinkronisasi settings, dan billing. Riwayat chat belum bertahan setelah halaman dimuat ulang karena penyimpanan server belum tersedia. Form settings belum menyimpan ke tabel `profiles`.

---

## Struktur folder

```
src/
├─ app/
│  ├─ (auth)/
│  │  ├─ layout.tsx           # Split-screen auth shell
│  │  ├─ login/page.tsx
│  │  └─ register/page.tsx
│  ├─ (app)/
│  │  ├─ layout.tsx           # AuthUserProvider + AppShell wrapper
│  │  ├─ dashboard/page.tsx
│  │  ├─ chat/page.tsx
│  │  ├─ tools/page.tsx
│  │  ├─ history/page.tsx
│  │  ├─ profile/page.tsx
│  │  └─ settings/page.tsx
│  ├─ about/page.tsx          # Tentang Kami
│  ├─ help/page.tsx           # Pusat Bantuan
│  ├─ api/chat/route.ts       # Proxy streaming server-side ke 9Router
│  ├─ auth/callback/route.ts  # Tukar kode konfirmasi email jadi session
│  ├─ globals.css             # Design tokens, utilities, animations
│  ├─ layout.tsx              # Fonts, metadata, global shell
│  ├─ page.tsx                # Landing page
│  ├─ not-found.tsx
│  └─ icon.svg
├─ proxy.ts                   # Refresh session + route protection (Next 16 proxy)
├─ components/
│  ├─ app/                    # StatCard, UsageChart
│  ├─ auth/                   # LoginForm, RegisterForm, AuthUserProvider, UserGreeting
│  ├─ brand/                  # Logo + LogoMark
│  ├─ chat/                   # ChatWorkspace
│  ├─ history/                # HistoryList
│  ├─ landing/                # Hero, AppPreview, Features, Pricing, FAQ, ...
│  ├─ layout/                 # SiteHeader, SiteFooter, AppShell, PageHeader
│  ├─ settings/               # SettingsTabs
│  ├─ tools/                  # ToolCard, ToolsExplorer
│  └─ ui/                     # Button, Card, Input, Badge, Switch, ...
├─ lib/
│  ├─ ai/                     # models.ts, prompt.ts, stream-client.ts
│  ├─ data/                   # navigation, tools, content
│  ├─ supabase/               # client.ts, server.ts, config.ts
│  └─ utils.ts                # cn(), formatters
├─ supabase/
│  └─ schema.sql              # profiles table, RLS, signup trigger
└─ public/                    # static assets
```

---

## Design system

- **Canvas:** `#060609` charcoal, layered surfaces `#0b0b11` → `#15151e`.
- **Accent:** violet `#8b5cf6` → blue `#3b82f6`.
- **Type:** Geist Sans (UI) + Geist Mono (numbers, shortcuts, labels).
- **Motifs:** glass panels, 1px hairline borders, grid + dot textures, violet/blue ambient glows, subtle noise overlay.
- **Primitives:** `Button` (7 variants, 6 sizes), `Card`, `Badge`, `Input`, `Textarea`, `Label`, `Switch`, `Progress`, `Avatar`, `Separator`.
- **Motion:** entrance fades, floating preview chips, hover spotlights; disabled under `prefers-reduced-motion`.
- **Responsive:** mobile bottom navigation + slide-over sidebar, fluid grids from 320px to ultrawide.

---

## Tahap berikutnya

1. Simpan/sinkronkan profil (nama, username, bio) ke tabel `profiles`.
2. Simpan percakapan dan tool output ke database (`conversations`, `messages`, `tool_runs`) + RLS, agar riwayat bertahan setelah reload.
3. Billing/credits, kuota nyata, dan pengaturan yang persisten.
4. Reset password + verifikasi email dengan template Supabase kustom.
