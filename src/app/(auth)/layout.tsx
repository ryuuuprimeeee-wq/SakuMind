import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-canvas">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1200px] flex-col px-4 sm:px-6">
        <header className="flex h-16 items-center justify-between">
          <Logo href="/" />
          <Link href="/" className="text-sm text-muted transition-colors hover:text-ink">
            Kembali ke beranda
          </Link>
        </header>

        <main id="main" className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[440px]">{children}</div>
        </main>

        <footer className="flex flex-col gap-2 border-t border-line py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 SakuMind AI</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="transition-colors hover:text-ink">Privasi</Link>
            <Link href="/terms" className="transition-colors hover:text-ink">Ketentuan</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
