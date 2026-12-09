"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Info, LogOut, MoreHorizontal, Settings, User, Zap } from "lucide-react";
import { useAuthUser } from "@/components/auth/auth-user-provider";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

type AccountMenuProps = {
  variant: "sidebar" | "topbar";
};

export function AccountMenu({ variant }: AccountMenuProps) {
  const { user, signOut } = useAuthUser();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: MouseEvent) {
      const target = event.target;
      if (target instanceof Element && target.closest("[data-account-menu]")) return;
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

  const firstName = user.name.trim().split(/\s+/)[0] || "Akun";

  return (
    <div data-account-menu className={cn("relative", variant === "topbar" && "hidden sm:block")}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Buka menu akun"
        className={cn(
          "transition-colors",
          variant === "sidebar"
            ? "flex w-full items-center gap-2.5 rounded-xl px-1 py-1 text-left hover:bg-white/[0.03]"
            : "flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-white/[0.05]",
        )}
      >
        <Avatar name={user.name} size={variant === "sidebar" ? "md" : "sm"} status="online" />
        {variant === "sidebar" ? (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12.5px] font-medium text-ink">
                {user.name || "Memuat akun…"}
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-faint">
                {user.email || "SakuMind AI"}
              </span>
            </span>
            <span className="flex size-8 items-center justify-center rounded-lg text-faint">
              <MoreHorizontal className="size-4" />
            </span>
          </>
        ) : (
          <span className="text-left">
            <span className="block text-[12px] leading-tight font-medium text-ink">{firstName}</span>
            <span className="block text-[10px] leading-tight text-faint">Paket Gratis</span>
          </span>
        )}
      </button>

      {open ? (
        <div
          role="menu"
          className={cn(
            "absolute right-0 z-50 w-56 overflow-hidden rounded-xl border border-white/[0.1] bg-[#0c0c12] p-1 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.95)] backdrop-blur-xl",
            variant === "sidebar" ? "bottom-full mb-2" : "top-full mt-2",
          )}
        >
          <div className="px-2.5 py-2">
            <p className="truncate text-[11px] font-medium text-ink">
              {user.name || "Memuat akun…"}
            </p>
            <p className="truncate text-[9.5px] text-faint">{user.email}</p>
          </div>
          <div className="my-1 h-px bg-white/[0.06]" />

          <Link
            href="/profile"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] text-muted transition-colors hover:bg-white/[0.05] hover:text-ink"
          >
            <User className="size-3.5" />
            Profil Saya
          </Link>
          <Link
            href="/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] text-muted transition-colors hover:bg-white/[0.05] hover:text-ink"
          >
            <Settings className="size-3.5" />
            Pengaturan
          </Link>
          <Link
            href="/about"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px] text-muted transition-colors hover:bg-white/[0.05] hover:text-ink"
          >
            <Info className="size-3.5" />
            Tentang Kami
          </Link>

          <div className="mx-1 my-1 rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-2">
            <p className="flex items-center gap-1.5 text-[10px] font-medium text-ink">
              <Zap className="size-3 text-violet-soft" />
              Paket Gratis
            </p>
            <p className="mt-0.5 text-[9px] text-faint">2.000 kredit per bulan</p>
            <Link
              href="/settings"
              onClick={() => setOpen(false)}
              className="mt-1.5 inline-flex items-center gap-0.5 text-[9.5px] font-medium text-violet-soft hover:text-white"
            >
              Lihat paket
              <ChevronRight className="size-2.5" />
            </Link>
          </div>

          <div className="my-1 h-px bg-white/[0.06]" />
          {user.authenticated ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                void signOut();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] text-red-300 transition-colors hover:bg-red-500/10 hover:text-red-200"
            >
              <LogOut className="size-3.5" />
              Keluar
            </button>
          ) : (
            <p className="px-2.5 py-1.5 text-[9px] text-faint">Memuat sesi…</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
