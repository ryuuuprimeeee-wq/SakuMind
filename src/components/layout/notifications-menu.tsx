"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, ChevronRight, ShieldCheck, X, Zap } from "lucide-react";
import { useAuthUser } from "@/components/auth/auth-user-provider";

export function NotificationsMenu() {
  const { user } = useAuthUser();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-notifications]")) return;
      setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div data-notifications className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative flex size-9 items-center justify-center rounded-xl text-muted transition-colors hover:bg-white/[0.06] hover:text-ink"
        aria-label="Buka notifikasi"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <Bell className="size-[18px]" />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Notifikasi akun"
          className="absolute top-full right-0 z-50 mt-2 w-[320px] overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0c0c12] shadow-[0_24px_70px_-24px_rgba(0,0,0,0.95)]"
        >
          <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
            <div>
              <p className="text-[12px] font-semibold text-ink">Notifikasi</p>
              <p className="mt-0.5 text-[9.5px] text-faint">Informasi akun Anda saat ini</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="flex size-7 items-center justify-center rounded-lg text-faint transition-colors hover:bg-white/[0.06] hover:text-ink"
              aria-label="Tutup notifikasi"
            >
              <X className="size-3.5" />
            </button>
          </div>

          <div className="space-y-2 p-3">
            <div className="flex gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                <ShieldCheck className="size-3.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-ink">Akun aktif</p>
                <p className="mt-0.5 truncate text-[10px] leading-relaxed text-faint">
                  {user.authenticated
                    ? `Masuk sebagai ${user.email}`
                    : "Memuat data sesi dari Supabase…"}
                </p>
              </div>
            </div>

            <div className="flex gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-violet/20 bg-violet/10 text-violet-soft">
                <Zap className="size-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-ink">Paket Gratis aktif</p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-faint">
                  2.000 kredit setiap 24 jam. Tanpa kartu kredit.
                </p>
                <Link
                  href="/settings"
                  onClick={() => setOpen(false)}
                  className="mt-1.5 inline-flex items-center gap-0.5 text-[10px] font-medium text-violet-soft transition-colors hover:text-white"
                >
                  Lihat detail paket
                  <ChevronRight className="size-2.5" />
                </Link>
              </div>
            </div>

            <p className="px-1 pt-1 text-center text-[9px] leading-relaxed text-faint">
              Belum ada notifikasi lain. Aktivitas akun dan kabar fitur baru akan
              muncul di sini.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
