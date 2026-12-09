import {
  History,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type AppNavItem = {
  label: string;
  href: "/dashboard" | "/chat" | "/tools" | "/history" | "/settings";
  icon: LucideIcon;
  description: string;
};

export const appNav: AppNavItem[] = [
  {
    label: "Dasbor",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Ringkasan ruang kerja Anda",
  },
  {
    label: "AI Chat",
    href: "/chat",
    icon: MessageSquare,
    description: "Tanya apa saja ke asisten AI",
  },
  {
    label: "Alat AI",
    href: "/tools",
    icon: Sparkles,
    description: "Alat siap pakai untuk tugas harian",
  },
  {
    label: "Riwayat",
    href: "/history",
    icon: History,
    description: "Semua percakapan dan hasil Anda",
  },
  {
    label: "Pengaturan",
    href: "/settings",
    icon: Settings,
    description: "Kelola akun dan tampilan",
  },
];

export const landingNav = [
  { label: "Fitur", href: "#features" },
  { label: "Alat AI", href: "#tools" },
  { label: "Harga", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export const secondaryNav = [
  { label: "Profil Saya", href: "/profile", description: "Lihat dan atur data akun Anda" },
  { label: "Pengaturan", href: "/settings", description: "Tampilan, notifikasi, dan paket" },
  { label: "Pusat Bantuan", href: "/help", description: "Panduan dan pertanyaan umum" },
  { label: "Tentang Kami", href: "/about", description: "Kenali SakuMind AI dan pembuatnya" },
];
