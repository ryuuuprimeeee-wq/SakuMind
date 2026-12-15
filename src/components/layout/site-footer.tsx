import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const footerLinks = [
  {
    title: "Produk",
    links: [
      { label: "AI Chat", href: "/chat" },
      { label: "Alat AI", href: "/tools" },
      { label: "Harga", href: "/#harga" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Perusahaan",
    links: [
      { label: "Tentang", href: "/about" },
      { label: "Pusat bantuan", href: "/help" },
      { label: "Fitur", href: "/#fitur" },
      { label: "Cara kerja", href: "/#cara-kerja" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Kebijakan privasi", href: "/privacy" },
      { label: "Ketentuan layanan", href: "/terms" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo href="/" />
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
              SakuMind AI membantu menulis, memahami materi, dan menyelesaikan tugas sehari-hari dalam Bahasa Indonesia.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {footerLinks.map((group) => (
              <div key={group.title}>
                <h3 className="text-sm font-medium text-ink">{group.title}</h3>
                <ul className="mt-4 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-sm text-muted transition-colors hover:text-ink">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 SakuMind AI. Dikembangkan oleh Syahrul Ramadhan.</p>
          <p>sakumind.ai</p>
        </div>
      </div>
    </footer>
  );
}
