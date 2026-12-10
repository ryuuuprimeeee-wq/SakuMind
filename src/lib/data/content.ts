export type HistoryType = "chat" | "tool" | "document";

export type HistoryItem = {
  id: string;
  title: string;
  preview: string;
  type: HistoryType;
  source: string;
  date: string;
  time: string;
  messages: number;
  pinned?: boolean;
};

export const historyItems: HistoryItem[] = [
  {
    id: "h1",
    title: "Teks halaman utama SakuMind AI",
    preview:
      "Merapikan pesan produk sebagai asisten AI sehari-hari dengan bahasa yang hangat dan mudah dipahami.",
    type: "chat",
    source: "AI Chat",
    date: "Hari ini",
    time: "14:32",
    messages: 24,
    pinned: true,
  },
  {
    id: "h2",
    title: "Laporan Q3 → ringkasan eksekutif",
    preview:
      "Lima temuan utama, tiga risiko, dan fokus yang disarankan untuk kuartal berikutnya.",
    type: "tool",
    source: "AI Document",
    date: "Hari ini",
    time: "11:08",
    messages: 1,
    pinned: true,
  },
  {
    id: "h3",
    title: "Race condition di hook useWorkspace",
    preview:
      "Effect diperbaiki agar permintaan lama dibatalkan, ditambah status loading yang jelas.",
    type: "chat",
    source: "AI Chat",
    date: "Kemarin",
    time: "18:45",
    messages: 12,
  },
  {
    id: "h4",
    title: "Prompt gambar toko buku cyberpunk",
    preview:
      "Sinematik 35mm, neon di tengah hujan, cahaya hangat dari dalam toko, depth of field tipis.",
    type: "tool",
    source: "Image Prompt Studio",
    date: "Kemarin",
    time: "16:20",
    messages: 1,
  },
  {
    id: "h5",
    title: "Balasan untuk penawaran kerja sama",
    preview:
      "Penolakan yang sopan disertai tawaran panggilan singkat minggu depan. Ramah dan langsung.",
    type: "tool",
    source: "Email Copilot",
    date: "6 Des",
    time: "09:14",
    messages: 1,
  },
  {
    id: "h6",
    title: "Pembaruan produk — terjemahan Indonesia",
    preview:
      "Bahasa Indonesia yang natural dan mengalir, tanpa menghilangkan gaya asli produk.",
    type: "tool",
    source: "AI Translator",
    date: "5 Des",
    time: "20:03",
    messages: 1,
  },
  {
    id: "h7",
    title: "Ide alur onboarding",
    preview:
      "Empat arah onboarding yang berfokus pada waktu menuju manfaat, lengkap dengan plus-minusnya.",
    type: "chat",
    source: "AI Chat",
    date: "4 Des",
    time: "13:37",
    messages: 18,
  },
  {
    id: "h8",
    title: "Eksplorasi nama aplikasi fokus",
    preview:
      "Dua belas nama dikelompokkan menjadi tenang, minimal, dan menyenangkan, dengan tiga pilihan terbaik.",
    type: "tool",
    source: "Idea Brainstormer",
    date: "3 Des",
    time: "10:51",
    messages: 1,
  },
];

export const chatConversations = [
  { title: "Teks halaman utama", time: "Sekarang", active: true },
  { title: "Ringkasan laporan Q3", time: "11:08", active: false },
  { title: "Ide alur onboarding", time: "Kemarin", active: false },
  { title: "Perbaikan hook useWorkspace", time: "Kemarin", active: false },
  { title: "Balasan email kerja sama", time: "6 Des", active: false },
  { title: "Terjemahan pembaruan produk", time: "5 Des", active: false },
];

export type ChatRole = "user" | "assistant";

export type ChatAttachment = {
  name: string;
  mimeType: string;
  dataUrl: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  imageUrl?: string;
  imagePrompt?: string;
  kind?: "text" | "image";
  attachments?: ChatAttachment[];
};

export const starterMessages: ChatMessage[] = [
  {
    id: "m1",
    role: "assistant",
    content:
      "Halo. Saya SakuMind, asisten AI Anda. Saya bisa membantu menulis, belajar, dan menyelesaikan tugas sehari-hari. Mau mulai dari apa?",
  },
  {
    id: "m2",
    role: "user",
    content:
      "Bantu saya menyusun rencana belajar untuk ujian minggu depan. Saya punya lima hari dan tiga mata pelajaran.",
  },
  {
    id: "m3",
    role: "assistant",
    content:
      "Berikut rencana yang seimbang dan tidak membuat Anda kelelahan:\n\nHari 1 — pelajaran tersulit, 2 sesi × 45 menit, lalu ringkasan singkat.\nHari 2–3 — dua pelajaran lain, selang-seling dengan latihan soal.\nHari 4 — ulangi materi yang masih salah, bukan semua materi.\nHari 5 — simulasi ujian singkat, lalu istirahat cukup.\n\nKunci: belajar dari kesalahan, bukan sekadar membaca ulang. Mau saya buatkan jadwal per jam?",
  },
];

export const chatSuggestions = [
  "Jelaskan materi ini dengan sederhana",
  "Tulis caption media sosial",
  "Ringkas dokumen saya",
  "Buat rencana belajar",
];
