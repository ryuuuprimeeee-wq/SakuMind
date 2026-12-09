import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";

const footerLinks = [
  {
    title: "Produk",
    links: [
      { label: "AI Chat", href: "/chat" },
      { label: "Alat AI", href: "/tools" },
      { label: "Dasbor", href: "/dashboard" },
      { label: "Harga", href: "/#pricing" },
    ],
  },
  {
    title: "Perusahaan",
    links: [
      { label: "Tentang Kami", href: "/about" },
      { label: "Fitur", href: "/#features" },
      { label: "Alur kerja", href: "/#workflow" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Bantuan",
    links: [
      { label: "Pusat Bantuan", href: "/help" },
      { label: "Panduan", href: "/#workflow" },
      { label: "Privasi", href: "/#faq" },
      { label: "Ketentuan", href: "/#faq" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative border-t border-white/[0.06] bg-surface/30">
      <div className="mx-auto w-full max-w-[1180px] px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Logo href="/" />
            <p className="mt-3 text-[11px] font-medium tracking-[0.02em] text-violet-soft">
              Asisten AI untuk Semua
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Bertanya, belajar, dan menemukan solusi dalam satu tempat. Dibuat agar
              teknologi AI terasa mudah untuk semua orang.
            </p>
            <div className="mt-5">
              <Badge variant="neutral" dot>
                Semua sistem berjalan normal
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footerLinks.map((group) => (
              <div key={group.title}>
                <h3 className="text-[12px] font-medium tracking-wider text-faint uppercase">
                  {group.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 border-t border-white/[0.06] pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-2 text-[11px] text-faint sm:flex-row sm:items-center sm:gap-3">
              <p>© 2026 SakuMind AI. Hak cipta dilindungi.</p>
              <span className="hidden h-3 w-px bg-white/[0.1] sm:block" aria-hidden="true" />
              <p className="text-muted/80">
                Dikembangkan oleh{" "}
                <Link
                  href="/about"
                  className="font-medium text-violet-200/85 transition-colors hover:text-violet-200"
                >
                  Syahrul Ramadhan
                </Link>
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-faint">
              <Link href="/help" className="inline-flex items-center gap-1 transition-colors hover:text-muted">
                Pusat bantuan
                <ArrowUpRight className="size-3" />
              </Link>
              <span>Dibuat dengan teliti</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
