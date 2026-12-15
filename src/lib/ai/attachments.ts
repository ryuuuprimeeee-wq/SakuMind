export type IncomingAttachment = {
  name: string;
  mimeType: string;
  dataUrl: string;
  kind?: "image" | "document";
};

export type ParsedAttachment = {
  name: string;
  mimeType: string;
  kind: "image" | "document";
  dataUrl?: string;
  text?: string;
  bytes: number;
};

const IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const DOC_MIME = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-powerpoint",
  "text/plain",
  "text/csv",
  "application/csv",
  "text/markdown",
  "text/x-markdown",
  "application/json",
]);
const TEXT_EXT = new Set([".txt", ".csv", ".md", ".json"]);
const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const DOC_EXT = new Set([".pdf", ".docx", ".doc", ".xlsx", ".xls", ".csv", ".pptx", ".ppt", ".txt", ".md", ".json"]);

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_DOC_BYTES = 4 * 1024 * 1024; // ~5.3MB as base64; keeps JSON body under common serverless limits
const MAX_IMAGES = 5;
const MAX_DOCS = 5;
const MAX_EXTRACTED_CHARS = 20000;

function extOf(name: string) {
  const m = name.toLowerCase().match(/\.[a-z0-9]+$/);
  return m?.[0] ?? "";
}

function parseDataUrl(dataUrl: string): { mimeType: string; buffer: Buffer } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) return null;
  const mimeType = match[1].toLowerCase().trim();
  const b64 = match[2].replace(/\s/g, "");
  try {
    return { mimeType, buffer: Buffer.from(b64, "base64") };
  } catch {
    return null;
  }
}

function normalizeMime(mimeType: string, name: string) {
  const mime = mimeType.toLowerCase().trim();
  const ext = extOf(name);
  if (mime === "application/octet-stream" || !mime) {
    if (ext === ".pdf") return "application/pdf";
    if (ext === ".docx") return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    if (ext === ".doc") return "application/msword";
    if (ext === ".xlsx") return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    if (ext === ".xls") return "application/vnd.ms-excel";
    if (ext === ".pptx") return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
    if (ext === ".ppt") return "application/vnd.ms-powerpoint";
    if (ext === ".csv") return "text/csv";
    if (ext === ".txt") return "text/plain";
    if (ext === ".md") return "text/markdown";
    if (ext === ".json") return "application/json";
    if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
    if (ext === ".png") return "image/png";
    if (ext === ".webp") return "image/webp";
  }
  return mime;
}

async function extractPdfText(buffer: Buffer): Promise<string> {
  const mod = await import("pdf-parse") as unknown as {
    default?: (b: Buffer) => Promise<{ text?: string }>;
    PDFParse?: new (opts: { data: Uint8Array; verbosity?: number }) => {
      getText: () => Promise<{ text?: string }>;
      destroy: () => Promise<void>;
    };
  };
  const pdfParse = mod.default;
  if (typeof pdfParse === "function") {
    const result = await pdfParse(buffer);
    return String(result?.text ?? "").trim();
  }
  if (mod.PDFParse) {
    const parser = new mod.PDFParse({ data: new Uint8Array(buffer), verbosity: 0 });
    try {
      const result = await parser.getText();
      return String(result?.text ?? "").trim();
    } finally {
      await parser.destroy().catch(() => {});
    }
  }
  throw new Error("Parser PDF tidak tersedia.");
}

async function extractDocxText(buffer: Buffer): Promise<string> {
  const mod = await import("mammoth") as unknown as {
    default?: { extractRawText: (o: { buffer: Buffer }) => Promise<{ value?: string }> };
    extractRawText?: (o: { buffer: Buffer }) => Promise<{ value?: string }>;
  };
  const mammoth = mod.default ?? mod;
  if (!mammoth?.extractRawText) throw new Error("Parser DOCX tidak tersedia.");
  const result = await mammoth.extractRawText({ buffer });
  return String(result?.value ?? "").trim();
}

async function extractSpreadsheetText(buffer: Buffer, name: string): Promise<string> {
  const xlsx = await import("xlsx");
  const workbook = xlsx.read(buffer, { type: "buffer", cellDates: true });
  const sheetNames = workbook.SheetNames.slice(0, 8);
  const parts: string[] = [];
  for (const sheetName of sheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;
    const csv = xlsx.utils.sheet_to_csv(sheet, { blankrows: false }).trim();
    if (!csv) continue;
    const lines = csv.split(/\r?\n/).slice(0, 200);
    parts.push(`## Sheet: ${sheetName}\n${lines.join("\n")}`);
  }
  if (parts.length === 0) {
    throw new Error(`Tidak ada data yang bisa dibaca dari ${name}.`);
  }
  return parts.join("\n\n");
}

async function extractPptxText(buffer: Buffer, name: string): Promise<string> {
  const JSZip = (await import("jszip")).default;
  const zip = await JSZip.loadAsync(buffer);
  const slideFiles = Object.keys(zip.files)
    .filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p))
    .sort((a, b) => {
      const na = Number(a.match(/slide(\d+)\.xml$/)?.[1] ?? 0);
      const nb = Number(b.match(/slide(\d+)\.xml$/)?.[1] ?? 0);
      return na - nb;
    });

  if (slideFiles.length === 0) {
    throw new Error(`Tidak ada slide yang bisa dibaca dari ${name}.`);
  }

  const slides: string[] = [];
  for (const [index, path] of slideFiles.entries()) {
    const xml = await zip.files[path].async("string");
    const texts = Array.from(xml.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g))
      .map((m) => m[1]
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .trim())
      .filter(Boolean);
    const unique = texts.filter((t, i) => t !== texts[i - 1]);
    if (unique.length > 0) {
      slides.push(`## Slide ${index + 1}\n${unique.join("\n")}`);
    }
  }

  if (slides.length === 0) {
    throw new Error(`Tidak ada teks yang bisa dibaca dari ${name}.`);
  }
  return slides.join("\n\n");
}

function extractPlainText(buffer: Buffer): string {
  return buffer.toString("utf8").replace(/\u0000/g, "").trim();
}

function truncateText(text: string, maxChars: number) {
  const normalized = text.replace(/\r\n/g, "\n").replace(/[ \t]+\n/g, "\n").trim();
  if (normalized.length <= maxChars) return normalized;
  return normalized.slice(0, maxChars) + "\n\n[Dokumen dipotong karena terlalu panjang]";
}

function hasMeaningfulText(text: string) {
  const withoutPageMarkers = text
    .replace(/--\s*\d+\s+of\s+\d+\s*--/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return withoutPageMarkers.length >= 20;
}

function unsupportedLegacyMessage(ext: string, name: string) {
  if (ext === ".doc") return `Format .doc (Word lama) belum didukung untuk ekstraksi otomatis: ${name}. Simpan sebagai .docx atau PDF lalu unggah ulang.`;
  if (ext === ".ppt") return `Format .ppt (PowerPoint lama) belum didukung untuk ekstraksi otomatis: ${name}. Simpan sebagai .pptx atau PDF lalu unggah ulang.`;
  return `Format file tidak didukung: ${name}.`;
}

function sanitizeExtractionError(name: string, ext: string, err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err ?? "");
  const msg = raw.toLowerCase();

  if (msg.includes("password") || msg.includes("encrypted")) {
    return `File ${name} terenkripsi/terkunci password sehingga tidak bisa dibaca.`;
  }
  if (ext === ".pdf" && (msg.includes("invalid pdf") || msg.includes("pdf header") || msg.includes("format error") || msg.includes("bad xref") || msg.includes("xref"))) {
    return `File PDF ${name} tampak rusak atau tidak valid. Coba buka ulang lalu simpan/export ulang PDF tersebut.`;
  }
  if (ext === ".pdf" && (msg.includes("worker") || msg.includes("dommatrix") || msg.includes("canvas"))) {
    return `Server gagal memproses PDF ${name} saat ekstraksi. Coba kirim ulang; jika masih gagal, export ulang PDF sebagai PDF standar.`;
  }
  if (msg.includes("no text") || msg.includes("tidak ada teks") || msg.includes("tidak ada data")) {
    return raw || `Tidak ada teks yang bisa dibaca dari ${name}.`;
  }

  console.error("[attachments] extract failed", { name, ext, message: raw.slice(0, 300) });
  if (ext === ".pdf") {
    return `Gagal membaca isi PDF ${name}. File mungkin rusak, terenkripsi, atau formatnya tidak bisa diproses.`;
  }
  return `Gagal membaca isi file ${name}. Pastikan file tidak rusak.`;
}

export async function parseIncomingAttachments(input: unknown): Promise<{ attachments: ParsedAttachment[]; error?: string }> {
  if (!Array.isArray(input)) return { attachments: [] };
  const attachments: ParsedAttachment[] = [];
  let imageCount = 0;
  let docCount = 0;

  for (const item of input) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const dataUrl = typeof rec.dataUrl === "string" ? rec.dataUrl : "";
    const name = typeof rec.name === "string" ? rec.name.slice(0, 160) : "file";
    if (!dataUrl) continue;

    const parsed = parseDataUrl(dataUrl);
    if (!parsed) return { attachments: [], error: `Format file tidak valid: ${name}` };
    const mimeType = normalizeMime(parsed.mimeType, name);
    const ext = extOf(name);
    const bytes = parsed.buffer.byteLength;

    const isImage = IMAGE_MIME.has(mimeType) || IMAGE_EXT.has(ext);
    const isDoc = DOC_MIME.has(mimeType) || DOC_EXT.has(ext);

    if (isImage) {
      if (!IMAGE_MIME.has(mimeType)) return { attachments: [], error: `Format gambar tidak didukung: ${name}` };
      if (bytes > MAX_IMAGE_BYTES) return { attachments: [], error: `Ukuran gambar terlalu besar (maks 4MB): ${name}` };
      imageCount++;
      if (imageCount > MAX_IMAGES) return { attachments: [], error: `Maksimal ${MAX_IMAGES} gambar per pesan.` };
      attachments.push({ name, mimeType, kind: "image", dataUrl, bytes });
      continue;
    }

    if (isDoc) {
      if (ext === ".doc" || ext === ".ppt") {
        return { attachments: [], error: unsupportedLegacyMessage(ext, name) };
      }
      if (bytes > MAX_DOC_BYTES) return { attachments: [], error: `Ukuran dokumen terlalu besar (maks 4MB): ${name}` };
      docCount++;
      if (docCount > MAX_DOCS) return { attachments: [], error: `Maksimal ${MAX_DOCS} dokumen per pesan.` };

      let text = "";
      try {
        if (mimeType === "application/pdf" || ext === ".pdf") {
          text = await extractPdfText(parsed.buffer);
        } else if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || ext === ".docx") {
          text = await extractDocxText(parsed.buffer);
        } else if (mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || mimeType === "application/vnd.ms-excel" || ext === ".xlsx" || ext === ".xls") {
          text = await extractSpreadsheetText(parsed.buffer, name);
        } else if (mimeType === "application/vnd.openxmlformats-officedocument.presentationml.presentation" || ext === ".pptx") {
          text = await extractPptxText(parsed.buffer, name);
        } else if (mimeType === "text/csv" || mimeType === "text/plain" || mimeType === "text/markdown" || mimeType === "text/x-markdown" || mimeType === "application/json" || TEXT_EXT.has(ext)) {
          text = extractPlainText(parsed.buffer);
        } else {
          return { attachments: [], error: `Format dokumen tidak didukung: ${name}` };
        }
      } catch (e) {
        return { attachments: [], error: sanitizeExtractionError(name, ext, e) };
      }

      if (!text.trim() || (ext === ".pdf" && !hasMeaningfulText(text))) {
        if (ext === ".pdf") {
          return { attachments: [], error: `PDF "${name}" tidak berisi teks yang bisa dibaca (kemungkinan hasil scan/gambar). Gunakan PDF dengan teks yang bisa diseleksi, atau unggah halamannya sebagai gambar.` };
        }
        return { attachments: [], error: `Tidak ada teks yang bisa dibaca dari ${name}.` };
      }

      attachments.push({ name, mimeType, kind: "document", text: truncateText(text, MAX_EXTRACTED_CHARS), bytes });
      continue;
    }

    return { attachments: [], error: `Format file tidak didukung: ${name}. Gunakan gambar, PDF, DOCX, XLSX/XLS, PPTX, TXT, CSV, MD, atau JSON.` };
  }

  return { attachments };
}
