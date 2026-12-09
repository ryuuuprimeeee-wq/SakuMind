import {
  ArrowUp,
  Check,
  FileText,
  History,
  Lock,
  MessageSquare,
  Paperclip,
  Plus,
  Search,
  Settings,
  Sparkles,
} from "lucide-react";

const miniNav = [
  { icon: MessageSquare, label: "Chat", active: true },
  { icon: Sparkles, label: "Alat AI", active: false },
  { icon: History, label: "Riwayat", active: false },
];

export function AppPreview() {
  return (
    <div className="relative mx-auto mt-12 w-full max-w-[1010px] px-1 sm:mt-16 sm:px-4">
      <div
        aria-hidden="true"
        className="absolute inset-x-16 -top-8 h-40 rounded-full bg-violet/20 blur-[100px]"
      />

      <div
        className="absolute top-28 -left-28 z-20 hidden w-[196px] animate-float rounded-2xl border border-white/10 bg-[#0d0d14]/95 p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl xl:block"
        aria-hidden="true"
      >
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-400/10 text-cyan-300">
            <FileText className="size-3.5" />
          </span>
          <div>
            <p className="text-[10.5px] font-medium text-ink">AI Document</p>
            <p className="text-[9px] text-faint">Laporan Q3</p>
          </div>
          <span className="ml-auto flex size-4 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
            <Check className="size-2.5" />
          </span>
        </div>
        <div className="mt-3 space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-white/[0.07]" />
          <div className="h-1.5 w-4/5 rounded-full bg-white/[0.07]" />
          <div className="h-1.5 w-3/5 rounded-full bg-white/[0.05]" />
        </div>
        <p className="mt-2.5 text-[9px] text-faint">Ringkasan siap dalam 4,2 detik</p>
      </div>

      <div
        className="absolute -right-24 bottom-24 z-20 hidden w-[188px] animate-float rounded-2xl border border-white/10 bg-[#0d0d14]/95 p-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl [animation-delay:1.8s] xl:block"
        aria-hidden="true"
      >
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg border border-violet/25 bg-violet/12 text-violet-soft">
            <Sparkles className="size-3.5" />
          </span>
          <p className="text-[10.5px] font-medium text-ink">Sedang menulis</p>
          <span className="ml-auto size-1.5 animate-pulse rounded-full bg-violet-soft" />
        </div>
        <p className="mt-2.5 text-[10px] text-muted">Email peluncuran · v2</p>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
          <div className="h-full w-[72%] rounded-full bg-linear-to-r from-violet to-blue" />
        </div>
        <p className="mt-2 text-[9px] text-faint">Nada: hangat · ringkas</p>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#09090f]/95 shadow-[0_50px_140px_-50px_rgba(0,0,0,1),inset_0_1px_0_rgba(255,255,255,0.06)]">
        <div className="flex h-9 items-center gap-1.5 border-b border-white/[0.06] bg-white/[0.02] px-3.5">
          <span className="size-2 rounded-full bg-[#ff5f57]/70" />
          <span className="size-2 rounded-full bg-[#febc2e]/70" />
          <span className="size-2 rounded-full bg-[#28c840]/70" />
          <div className="mx-auto flex h-5 w-64 max-w-[58%] items-center justify-center gap-1.5 rounded-md border border-white/[0.06] bg-black/30 text-[9px] text-faint">
            <Lock className="size-2.5" />
            sakumind.ai/chat
          </div>
          <div className="w-10" />
        </div>

        <div className="grid sm:grid-cols-[172px_1fr]">
          <div className="hidden flex-col border-r border-white/[0.06] bg-white/[0.012] p-3 sm:flex">
            <div className="flex items-center gap-2 px-1.5 py-1">
              <span className="flex size-5 items-center justify-center rounded-md bg-linear-to-br from-violet to-blue">
                <svg viewBox="0 0 24 24" fill="none" className="size-3">
                  <path
                    d="M17 7.6h-6.4a2.6 2.6 0 0 0 0 5.2h3a2.6 2.6 0 0 1 0 5.2H7"
                    stroke="white"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="text-[11px] font-semibold tracking-tight text-ink">SakuMind</span>
            </div>

            <div className="mt-3 flex h-7 items-center gap-1.5 rounded-lg bg-white/[0.06] px-2 text-[9.5px] text-muted">
              <Plus className="size-3" />
              Chat baru
              <span className="ml-auto rounded border border-white/10 px-1 font-mono text-[8px] text-faint">
                N
              </span>
            </div>

            <div className="mt-3 space-y-0.5">
              {miniNav.map((item) => (
                <div
                  key={item.label}
                  className={
                    item.active
                      ? "flex items-center gap-2 rounded-lg bg-white/[0.055] px-2 py-1.5 text-[10px] font-medium text-ink"
                      : "flex items-center gap-2 rounded-lg px-2 py-1.5 text-[10px] text-faint"
                  }
                >
                  <item.icon className={item.active ? "size-3 text-violet-soft" : "size-3"} />
                  {item.label}
                </div>
              ))}
            </div>

            <div className="mt-4 px-1.5">
              <p className="text-[8px] font-medium tracking-[0.12em] text-faint/70 uppercase">
                Terbaru
              </p>
              <div className="mt-2 space-y-2">
                <p className="truncate text-[9.5px] text-muted">Email peluncuran</p>
                <p className="truncate text-[9.5px] text-faint">Ringkasan laporan Q3</p>
                <p className="truncate text-[9.5px] text-faint">Ide alur onboarding</p>
              </div>
            </div>

            <div className="mt-auto flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] p-2">
              <span className="flex size-5 items-center justify-center rounded-full bg-linear-to-br from-violet to-blue text-[7px] font-semibold text-white">
                RP
              </span>
              <div className="min-w-0">
                <p className="truncate text-[9px] font-medium text-ink">Rafi Pratama</p>
                <p className="text-[8px] text-faint">Paket Gratis</p>
              </div>
              <Settings className="ml-auto size-3 text-faint" />
            </div>
          </div>

          <div className="flex min-w-0 flex-col">
            <div className="flex h-11 items-center gap-2 border-b border-white/[0.06] px-4">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-ink">Email peluncuran</p>
                <p className="text-[8.5px] text-faint">Draf tersimpan barusan</p>
              </div>
              <div className="ml-auto flex items-center gap-1.5">
                <span className="flex items-center gap-1 rounded-full border border-violet/20 bg-violet/10 px-2 py-1 text-[8.5px] font-medium text-violet-soft">
                  <Sparkles className="size-2.5" />
                  Saku-1
                </span>
                <span className="flex size-6 items-center justify-center rounded-md text-faint">
                  <Search className="size-3" />
                </span>
              </div>
            </div>

            <div className="space-y-4 p-4 sm:p-5">
              <div className="flex justify-end">
                <p className="max-w-[86%] rounded-2xl rounded-tr-sm border border-white/[0.08] bg-white/[0.055] px-3 py-2 text-[10.5px] leading-relaxed text-ink/90">
                  Tulis email peluncuran untuk SakuMind AI. Premium tetapi ramah —
                  bukan platform AI korporat biasa.
                </p>
              </div>

              <div className="flex gap-2.5">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-violet to-blue text-[8px] font-bold text-white">
                  S
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10.5px] leading-relaxed text-muted">
                    Ini draf pertama. Singkat, hangat, dan fokus pada rasa ingin
                    bergerak maju.
                  </p>
                  <div className="mt-2.5 rounded-xl border border-white/[0.08] bg-white/[0.025] p-3">
                    <p className="text-[8px] font-medium tracking-[0.12em] text-faint uppercase">
                      Subjek
                    </p>
                    <p className="mt-1 text-[10.5px] font-medium text-ink">
                      Kenali alat yang selalu siap menemani.
                    </p>
                    <div className="my-2.5 h-px w-full bg-white/[0.06]" />
                    <p className="text-[9.5px] leading-relaxed text-muted">
                      Halo — SakuMind AI adalah cara yang lebih tenang untuk
                      bekerja dengan AI. Satu chat, sekumpulan alat yang fokus, dan
                      semua hasil Anda di satu tempat.
                    </p>
                    <div className="mt-3 flex gap-1.5">
                      {["Lebih singkat", "Nada hangat", "Tambah CTA"].map((chip) => (
                        <span
                          key={chip}
                          className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[8.5px] text-muted"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-auto p-3 pt-0 sm:p-4 sm:pt-0">
              <div className="flex items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.035] p-2 pl-3 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset]">
                <span className="min-w-0 flex-1 truncate text-[9.5px] text-faint">
                  Tanya SakuMind apa saja…
                </span>
                <Paperclip className="size-3 shrink-0 text-faint" />
                <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-linear-to-b from-violet-500 to-violet-700 text-white">
                  <ArrowUp className="size-3" />
                </span>
              </div>
              <p className="mt-2 text-center text-[8px] text-faint/70">
                SakuMind bisa keliru. Periksa kembali informasi penting.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
