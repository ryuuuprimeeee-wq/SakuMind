import {
  Code2,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Languages,
  Lightbulb,
  Mail,
  PenLine,
  type LucideIcon,
} from "lucide-react";

export type ToolCategory =
  | "Menulis"
  | "Pemrograman"
  | "Desain"
  | "Produktivitas"
  | "Bahasa"
  | "Pendidikan"
  | "Kreatif";

export type ToolAccent = "violet" | "blue" | "cyan" | "emerald" | "amber" | "rose" | "indigo";

export type Tool = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  category: ToolCategory;
  accent: ToolAccent;
  badge?: string;
  inputLabel: string;
  placeholder: string;
  examplePrompt: string;
  cta: string;
};

export const tools: Tool[] = [
  {
    slug: "writer",
    name: "AI Writer",
    tagline: "Tulis, perbaiki, dan rapikan apa saja.",
    description:
      "Dari pesan singkat sampai caption media sosial, tulis dengan gaya yang jelas dan mudah dipahami.",
    icon: PenLine,
    category: "Menulis",
    accent: "violet",
    badge: "Populer",
    inputLabel: "Apa yang ingin Anda tulis?",
    placeholder: "Tulis email perkenalan produk untuk usaha kecil saya…",
    examplePrompt:
      "Tulis email perkenalan produk sepanjang 120 kata untuk aplikasi pencatat keuangan. Ramah, jelas, dan tanpa istilah rumit.",
    cta: "Mulai menulis",
  },
  {
    slug: "code",
    name: "Code Assistant",
    tagline: "Jelaskan, perbaiki, dan tulis kode.",
    description:
      "Tempel potongan kode atau jelaskan fitur yang Anda mau. Dapatkan kode rapi lengkap dengan penjelasan.",
    icon: Code2,
    category: "Pemrograman",
    accent: "blue",
    inputLabel: "Apa yang ingin dibuat atau diperiksa?",
    placeholder: "Periksa hook React ini dari potensi race condition…",
    examplePrompt:
      "Perbaiki hook React ini agar tidak terjadi race condition, lalu tambahkan penanganan error yang jelas.",
    cta: "Buka editor",
  },
  {
    slug: "image-prompt",
    name: "Image Prompt Studio",
    tagline: "Buat prompt untuk gambar yang memukau.",
    description:
      "Ubah ide sederhana menjadi prompt gambar yang detail: pencahayaan, sudut, komposisi, dan gaya visual.",
    icon: ImageIcon,
    category: "Desain",
    accent: "rose",
    inputLabel: "Gambarkan visual yang Anda mau",
    placeholder: "Toko buku cyberpunk yang tenang di malam hari, hujan, lampu neon…",
    examplePrompt:
      "Toko buku cyberpunk yang tenang di malam hari, hujan di jendela, pantulan neon hangat, gaya sinematik 35mm.",
    cta: "Buat prompt",
  },
  {
    slug: "document",
    name: "AI Document",
    tagline: "Dokumen panjang jadi ringkasan jelas.",
    description:
      "Ringkas laporan, catatan kuliah, dan transkrip rapat menjadi poin penting yang mudah dipahami.",
    icon: FileText,
    category: "Produktivitas",
    accent: "cyan",
    inputLabel: "Tempel teks atau tautan",
    placeholder: "Tempel laporan, catatan rapat, atau artikel di sini…",
    examplePrompt:
      "Ringkas laporan kuartal ini menjadi lima poin utama, lalu sebutkan tiga risiko terbesar.",
    cta: "Ringkas sekarang",
  },
  {
    slug: "translator",
    name: "AI Translator",
    tagline: "Terjemahkan tanpa kehilangan nuansa.",
    description:
      "Bukan sekadar terjemahan kata per kata. Makna, gaya bahasa, dan kesopanan tetap terjaga.",
    icon: Languages,
    category: "Bahasa",
    accent: "emerald",
    inputLabel: "Teks yang ingin diterjemahkan",
    placeholder: "Tempel pesan yang ingin diterjemahkan…",
    examplePrompt:
      "Terjemahkan pembaruan produk ini ke bahasa Indonesia yang natural dan ramah, tidak terasa seperti hasil terjemahan.",
    cta: "Terjemahkan",
  },
  {
    slug: "learning",
    name: "AI Learning",
    tagline: "Belajar apa saja, langkah demi langkah.",
    description:
      "Minta penjelasan sederhana untuk pelajaran sekolah, materi kuliah, atau keterampilan baru — lengkap dengan contoh.",
    icon: GraduationCap,
    category: "Pendidikan",
    accent: "amber",
    inputLabel: "Apa yang ingin Anda pelajari?",
    placeholder: "Jelaskan hukum Newton dengan contoh sehari-hari…",
    examplePrompt:
      "Jelaskan konsep fotosintesis untuk siswa SMA dengan bahasa sederhana, satu analogi, dan tiga contoh.",
    cta: "Mulai belajar",
  },
  {
    slug: "email-copilot",
    name: "Email Copilot",
    tagline: "Balasan yang terdengar seperti Anda.",
    description:
      "Ringkas percakapan email, atur nada yang tepat, lalu tulis balasan yang siap dikirim.",
    icon: Mail,
    category: "Produktivitas",
    accent: "indigo",
    inputLabel: "Apa yang perlu dibalas?",
    placeholder: "Tempel isi email atau jelaskan situasinya…",
    examplePrompt:
      "Tulis balasan singkat dan ramah untuk menolak undangan rapat, tetapi tawarkan panggilan 20 menit minggu depan.",
    cta: "Tulis balasan",
  },
  {
    slug: "brainstormer",
    name: "Idea Brainstormer",
    tagline: "Atasi buntu ide dalam hitungan detik.",
    description:
      "Cari sudut pandang, nama, kampanye, dan ide tak biasa sebelum Anda memutuskan.",
    icon: Lightbulb,
    category: "Kreatif",
    accent: "violet",
    inputLabel: "Ide apa yang ingin dicari?",
    placeholder: "Nama untuk aplikasi fokus yang tenang dan premium…",
    examplePrompt:
      "Beri saya 12 nama unik untuk aplikasi fokus yang tenang dan premium. Kelompokkan berdasarkan kesan yang dihadirkan.",
    cta: "Cari ide",
  },
];

export const toolCategories: Array<"Semua" | ToolCategory> = [
  "Semua",
  "Menulis",
  "Pemrograman",
  "Desain",
  "Produktivitas",
  "Bahasa",
  "Pendidikan",
  "Kreatif",
];
