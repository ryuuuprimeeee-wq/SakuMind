"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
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
    <header className="sticky top-0 z-50 border-b border-line bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-4 sm:px-6">
        <Logo href="/" />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi utama">
          {landingNav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm text-muted transition-colors hover:text-ink"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/about"
            className="rounded-md px-3 py-2 text-sm text-muted transition-colors hover:text-ink"
          >
            Tentang
          </Link>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>
            Masuk
          </Link>
          <Link href="/register" className={cn(buttonVariants({ variant: "primary", size: "sm" }))}>
            Mulai gratis
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="flex size-10 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-ink md:hidden"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-line bg-canvas px-4 py-4 md:hidden">
          <nav className="flex flex-col" aria-label="Navigasi seluler">
            {landingNav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-3 text-sm text-muted hover:bg-surface-2 hover:text-ink"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/about"
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-3 text-sm text-muted hover:bg-surface-2 hover:text-ink"
            >
              Tentang
            </Link>
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line pt-4">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className={buttonVariants({ variant: "secondary", size: "md" })}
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
      ) : null}
    </header>
  );
}
