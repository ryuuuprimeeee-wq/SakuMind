"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { landingNav } from "@/lib/data/navigation";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto w-full max-w-[1180px] px-4 pt-3 sm:px-6 sm:pt-4">
        <div className="flex h-14 items-center justify-between rounded-2xl border border-white/[0.08] bg-[#0b0b11]/80 px-3 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:h-16 sm:px-4">
          <Logo href="/" />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
            {landingNav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg px-3 py-2 text-[13px] font-medium text-muted transition-colors hover:bg-white/[0.05] hover:text-ink"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/about"
              className="rounded-lg px-3 py-2 text-[13px] font-medium text-muted transition-colors hover:bg-white/[0.05] hover:text-ink"
            >
              Tentang
            </Link>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-[13px]")}
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className={cn(buttonVariants({ variant: "primary", size: "sm" }), "group")}
            >
              Mulai gratis
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex size-10 items-center justify-center rounded-xl text-muted transition-colors hover:bg-white/[0.06] hover:text-ink md:hidden"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 top-[72px] z-40 md:hidden">
          <div className="absolute inset-0 bg-canvas/80 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="animate-fade-in relative mx-4 mt-2 rounded-2xl border border-white/10 bg-surface p-3 shadow-2xl">
            <nav className="flex flex-col" aria-label="Navigasi seluler">
              {landingNav.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-medium text-muted transition-colors hover:bg-white/[0.05] hover:text-ink"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/about"
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-muted transition-colors hover:bg-white/[0.05] hover:text-ink"
              >
                Tentang Kami
              </Link>
              <Link
                href="/help"
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-muted transition-colors hover:bg-white/[0.05] hover:text-ink"
              >
                Pusat Bantuan
              </Link>
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.07] pt-3">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className={buttonVariants({ variant: "outline", size: "md" })}
              >
                Masuk
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className={buttonVariants({ variant: "primary", size: "md" })}
              >
                Mulai gratis
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
