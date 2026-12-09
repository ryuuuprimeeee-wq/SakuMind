/**
 * Display models exposed in the UI. The `upstream` field lists the real 9Router
 * model ids to try, in order. These values contain no secrets and are safe to
 * import on the client.
 */
export type ChatModelId = "saku-1" | "saku-1-pro" | "saku-fast";

export type ChatModelPreset = {
  id: ChatModelId;
  label: string;
  hint: string;
  upstream: string[];
};

export const DEFAULT_MODEL_ID: ChatModelId = "saku-1";

export const chatModels: ChatModelPreset[] = [
  {
    id: "saku-1",
    label: "Saku-1",
    hint: "Seimbang untuk percakapan sehari-hari",
    upstream: ["openrouter/free"],
  },
  {
    id: "saku-1-pro",
    label: "Saku-1 Pro",
    hint: "Jawaban lebih mendalam dan terstruktur",
    upstream: ["openrouter/free"],
  },
  {
    id: "saku-fast",
    label: "Saku Fast",
    hint: "Cepat untuk pertanyaan singkat",
    upstream: ["openrouter/free"],
  },
];

export function isChatModelId(value: unknown): value is ChatModelId {
  return typeof value === "string" && chatModels.some((model) => model.id === value);
}

export function getChatModel(id: unknown): ChatModelPreset {
  return chatModels.find((model) => model.id === id) ?? chatModels[0];
}

export type ToolModeCategory =
  | "Umum"
  | "Programming & Technology"
  | "Writing & Creativity"
  | "Productivity";

export type ToolModeId =
  | "general"
  | "researcher"
  | "tutor"
  | "translator"
  | "summarizer"
  | "programmer"
  | "frontend-developer"
  | "backend-developer"
  | "uiux-designer"
  | "data-analyst"
  | "debugging-assistant"
  | "writer"
  | "copywriter"
  | "content-creator"
  | "creative-assistant"
  | "business-assistant"
  | "presentation-assistant"
  | "math-assistant"
  | "career-assistant"
  | "study-planner";

export type ToolMode = {
  id: ToolModeId;
  label: string;
  category: ToolModeCategory;
  hint: string;
  greeting: string;
  starter: string;
};

export const DEFAULT_TOOL_MODE: ToolModeId = "general";

export const toolModeCategories: ToolModeCategory[] = [
  "Umum",
  "Programming & Technology",
  "Writing & Creativity",
  "Productivity",
];

export const toolModes: ToolMode[] = [
  {
    id: "general",
    label: "General Assistant",
    category: "Umum",
    hint: "Asisten serbaguna untuk kebutuhan sehari-hari.",
    greeting: "Saya SakuMind. Tanyakan apa saja, dari ide sampai solusi sehari-hari.",
    starter: "Bantu saya menyusun rencana belajar minggu ini.",
  },
  {
    id: "researcher",
    label: "Researcher",
    category: "Umum",
    hint: "Riset, analisis, dan perbandingan topik.",
    greeting: "Mode Researcher aktif. Saya bisa bantu menganalisis, membandingkan, dan menjelaskan topik.",
    starter: "Bandingkan kelebihan dan kekurangan React dan Vue untuk proyek baru.",
  },
  {
    id: "tutor",
    label: "Tutor",
    category: "Umum",
    hint: "Menjelaskan materi secara bertahap dan mudah dipahami.",
    greeting: "Mode Tutor aktif. Tanyakan materi yang ingin kamu pelajari, nanti saya jelaskan langkah demi langkah.",
    starter: "Jelaskan cara kerja HTTP dengan bahasa sederhana.",
  },
  {
    id: "translator",
    label: "Translator",
    category: "Umum",
    hint: "Menerjemahkan teks dengan makna yang tetap natural.",
    greeting: "Mode Translator aktif. Kirim teks dan bahasa tujuan, saya akan menerjemahkannya secara natural.",
    starter: "Terjemahkan teks ini ke bahasa Inggris dengan nada profesional: \"Saya tertarik dengan produk Anda.\"",
  },
  {
    id: "summarizer",
    label: "Summarizer",
    category: "Umum",
    hint: "Meringkas teks, artikel, dan dokumen jadi poin penting.",
    greeting: "Mode Summarizer aktif. Tempel teks yang ingin diringkas, saya ambil poin pentingnya.",
    starter: "Ringkas teks ini menjadi 5 poin utama: [tempel teks di sini].",
  },
  {
    id: "programmer",
    label: "Programmer",
    category: "Programming & Technology",
    hint: "Menulis, memperbaiki, dan menjelaskan kode.",
    greeting: "Mode Programmer aktif. Kirim kode, error, atau fitur yang ingin kamu buat.",
    starter: "Periksa fungsi JavaScript ini dan jelaskan bug-nya.",
  },
  {
    id: "frontend-developer",
    label: "Frontend Developer",
    category: "Programming & Technology",
    hint: "HTML, CSS, JavaScript, React, Next.js, dan UI.",
    greeting: "Mode Frontend Developer aktif. Saya bisa bantu komponen UI, styling, dan masalah frontend.",
    starter: "Buatkan komponen card React + Tailwind yang responsif dan rapi.",
  },
  {
    id: "backend-developer",
    label: "Backend Developer",
    category: "Programming & Technology",
    hint: "API, database, server, PHP, Laravel, dan Node.js.",
    greeting: "Mode Backend Developer aktif. Saya bisa bantu API, database, autentikasi, dan logika server.",
    starter: "Buatkan contoh endpoint API Next.js untuk menyimpan data form.",
  },
  {
    id: "uiux-designer",
    label: "UI/UX Designer",
    category: "Programming & Technology",
    hint: "Evaluasi desain, layout, hierarchy, dan usability.",
    greeting: "Mode UI/UX Designer aktif. Jelaskan produk atau tampilanmu, saya bantu evaluasi dan sarannya.",
    starter: "Review struktur halaman landing page SaaS agar lebih jelas dan meyakinkan.",
  },
  {
    id: "data-analyst",
    label: "Data Analyst",
    category: "Programming & Technology",
    hint: "Analisis data, tabel, pola, dan interpretasi.",
    greeting: "Mode Data Analyst aktif. Kirim data atau pertanyaan analisis, saya bantu membaca polanya.",
    starter: "Saya punya data penjualan bulanan. Bagaimana cara menemukan tren dan anomali?",
  },
  {
    id: "debugging-assistant",
    label: "Debugging Assistant",
    category: "Programming & Technology",
    hint: "Mencari penyebab error lalu memberi perbaikan.",
    greeting: "Mode Debugging Assistant aktif. Kirim pesan error, kode, dan konteksnya supaya bisa saya telusuri.",
    starter: "Saya dapat error \"Cannot read properties of undefined\". Bagaimana cara melacak penyebabnya?",
  },
  {
    id: "writer",
    label: "Writer",
    category: "Writing & Creativity",
    hint: "Artikel, dokumen, dan penulisan yang rapi.",
    greeting: "Mode Writer aktif. Saya bisa bantu menulis, merapikan, atau memperbaiki teksmu.",
    starter: "Bantu tulis email profesional untuk meminta update proyek.",
  },
  {
    id: "copywriter",
    label: "Copywriter",
    category: "Writing & Creativity",
    hint: "Slogan, promosi, dan teks pemasaran yang kuat.",
    greeting: "Mode Copywriter aktif. Ceritakan produk dan target audiensmu, saya bantu buat copy-nya.",
    starter: "Buatkan 5 headline singkat untuk promosi aplikasi produktivitas.",
  },
  {
    id: "content-creator",
    label: "Content Creator",
    category: "Writing & Creativity",
    hint: "Ide konten dan naskah media sosial.",
    greeting: "Mode Content Creator aktif. Saya bisa bantu ide konten, hook, dan naskah singkat.",
    starter: "Buatkan 5 ide konten Instagram untuk brand edukasi teknologi.",
  },
  {
    id: "creative-assistant",
    label: "Creative Assistant",
    category: "Writing & Creativity",
    hint: "Brainstorming konsep dan ide kreatif.",
    greeting: "Mode Creative Assistant aktif. Ayo eksplor ide, konsep, atau sudut pandang baru.",
    starter: "Beri saya 10 ide nama fitur untuk aplikasi AI produktivitas.",
  },
  {
    id: "business-assistant",
    label: "Business Assistant",
    category: "Productivity",
    hint: "Ide bisnis, strategi, dan perencanaan usaha.",
    greeting: "Mode Business Assistant aktif. Saya bisa bantu merapikan ide bisnis dan langkah awalnya.",
    starter: "Bantu susun ide bisnis jasa desain sederhana untuk pemula.",
  },
  {
    id: "presentation-assistant",
    label: "Presentation Assistant",
    category: "Productivity",
    hint: "Outline dan materi presentasi yang terstruktur.",
    greeting: "Mode Presentation Assistant aktif. Saya bisa bantu menyusun outline slide dan poin presentasi.",
    starter: "Buatkan outline presentasi 7 slide tentang pengenalan produk AI.",
  },
  {
    id: "math-assistant",
    label: "Math Assistant",
    category: "Productivity",
    hint: "Memahami dan menyelesaikan soal matematika.",
    greeting: "Mode Math Assistant aktif. Tulis soalnya, saya bantu jelaskan langkah penyelesaiannya.",
    starter: "Jelaskan cara menyelesaikan persamaan 2x + 5 = 17 langkah demi langkah.",
  },
  {
    id: "career-assistant",
    label: "Career Assistant",
    category: "Productivity",
    hint: "CV, portofolio, dan persiapan karier.",
    greeting: "Mode Career Assistant aktif. Saya bisa bantu CV, portofolio, atau persiapan interview.",
    starter: "Bantu perbaiki ringkasan profil CV untuk fresh graduate IT.",
  },
  {
    id: "study-planner",
    label: "Study Planner",
    category: "Productivity",
    hint: "Menyusun jadwal dan strategi belajar.",
    greeting: "Mode Study Planner aktif. Ceritakan target belajarmu, saya bantu susun rencananya.",
    starter: "Buatkan jadwal belajar 2 minggu untuk mulai belajar JavaScript.",
  },
];

export function isToolModeId(value: unknown): value is ToolModeId {
  return typeof value === "string" && toolModes.some((mode) => mode.id === value);
}

export function getToolMode(id: unknown): ToolMode {
  return toolModes.find((mode) => mode.id === id) ?? toolModes[0];
}

export const CODING_MODE_IDS: ToolModeId[] = [
  "programmer",
  "frontend-developer",
  "backend-developer",
  "debugging-assistant",
  "data-analyst",
];

export function isCodingMode(id: unknown): boolean {
  return typeof id === "string" && (CODING_MODE_IDS as string[]).includes(id);
}
