import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "@/components/theme/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "SakuMind AI — Asisten AI untuk Semua",
    template: "%s · SakuMind AI",
  },
  description:
    "Bertanya, belajar, dan menemukan solusi dalam satu tempat. SakuMind AI membantu pelajar, mahasiswa, dan masyarakat umum menulis, memahami materi, dan menyelesaikan tugas harian.",
  keywords: [
    "SakuMind AI",
    "asisten AI",
    "AI Indonesia",
    "AI belajar",
    "AI menulis",
    "AI terjemahan",
    "alat AI gratis",
  ],
  authors: [{ name: "Syahrul Ramadhan" }],
  creator: "Syahrul Ramadhan",
  openGraph: {
    title: "SakuMind AI — Asisten AI untuk Semua",
    description:
      "Asisten AI gratis untuk bertanya, belajar, dan menemukan solusi. Satu ruang kerja yang sederhana untuk semua orang.",
    type: "website",
    siteName: "SakuMind AI",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "SakuMind AI — Asisten AI untuk Semua",
    description: "Asisten AI gratis untuk bertanya, belajar, dan menemukan solusi.",
  },
};

export const viewport: Viewport = {
  themeColor: "#060609",
  colorScheme: "dark",
};

const themeInitScript = `
(() => {
  try {
    const t = localStorage.getItem('sakumind-theme') || 'dark';
    const a = localStorage.getItem('sakumind-accent') || 'violet';
    const rm = localStorage.getItem('sakumind-reduce-motion') === '1';
    const resolved = t === 'system' ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : t;
    const root = document.documentElement;
    root.dataset.theme = resolved;
    root.dataset.accent = a;
    root.classList.toggle('dark', resolved === 'dark');
    root.classList.toggle('light', resolved === 'light');
    root.style.colorScheme = resolved;
    root.dataset.reduceMotion = rm ? 'true' : 'false';
  } catch {}
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className="noise-overlay min-h-full bg-canvas font-sans text-ink antialiased"
        suppressHydrationWarning
      >
        <a
          href="#main"
          className="sr-only rounded-lg bg-violet px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100]"
        >
          Lewati ke konten utama
        </a>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
