import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "@/components/theme/theme-provider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "SakuMind AI — Asisten AI untuk belajar dan bekerja",
    template: "%s | SakuMind AI",
  },
  description:
    "SakuMind AI membantu pelajar, mahasiswa, dan pekerja di Indonesia menulis, memahami materi, dan menyelesaikan tugas sehari-hari.",
  keywords: [
    "SakuMind AI",
    "asisten AI",
    "AI Indonesia",
    "AI belajar",
    "AI menulis",
    "alat AI",
  ],
  authors: [{ name: "Syahrul Ramadhan" }],
  creator: "Syahrul Ramadhan",
  openGraph: {
    title: "SakuMind AI — Asisten AI untuk belajar dan bekerja",
    description:
      "Asisten AI untuk menulis, memahami materi, dan menyelesaikan tugas sehari-hari. Dalam Bahasa Indonesia.",
    type: "website",
    siteName: "SakuMind AI",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "SakuMind AI — Asisten AI untuk belajar dan bekerja",
    description: "Asisten AI untuk menulis, memahami materi, dan menyelesaikan tugas sehari-hari.",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbfaf7",
  colorScheme: "light",
};

const themeInitScript = `
(() => {
  try {
    const t = localStorage.getItem('sakumind-theme') || 'light';
    const a = localStorage.getItem('sakumind-accent') || 'teal';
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
      className={`${plusJakarta.variable} ${GeistMono.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className="min-h-full bg-canvas font-sans text-ink antialiased"
        suppressHydrationWarning
      >
        <a
          href="#main"
          className="sr-only rounded-md bg-accent px-4 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100]"
        >
          Lewati ke konten utama
        </a>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
