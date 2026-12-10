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
  "text/plain",
  "text/csv",
  "application/csv",
  "text/markdown",
  "application/json",
]);
const TEXT_EXT = new Set([".txt", ".csv", ".md", ".json"]);
const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const DOC_EXT = new Set([".pdf", ".docx", ".txt", ".csv", ".md", ".json"]);

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_DOC_BYTES = 6 * 1024 * 1024;
const MAX_IMAGES = 5;
const MAX_DOCS = 3;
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
  // pdf-parse v1/v2 compatibility
  const mod = await import("pdf-parse") as unknown as {
    default?: (b: Buffer) => Promise<{ text?: string }>;
    PDFParse?: new (opts: { data: Uint8Array }) => { getText: () => Promise<{ text?: string }> };
  };
  const pdfParse = mod.default;
  if (typeof pdfParse === "function") {
    const result = await pdfParse(buffer);
    return String(result?.text ?? "").trim();
  }
  if (mod.PDFParse) {
    const parser = new mod.PDFParse({ data: new Uint8Array(buffer) });
    const result = await parser.getText();
    return String(result?.text ?? "").trim();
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

function extractPlainText(buffer: Buffer): string {
  // Basic UTF-8 decode; strip null bytes.
  return buffer.toString("utf8").replace(/\u0000/g, "").trim();
}

function truncateText(text: string, maxChars: number) {
  const normalized = text.replace(/\r\n/g, "\n").replace(/[ \t]+\n/g, "\n").trim();
  if (normalized.length <= maxChars) return normalized;
  return normalized.slice(0, maxChars) + "\n\n[Dokumen dipotong karena terlalu panjang]";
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
      if (bytes > MAX_DOC_BYTES) return { attachments: [], error: `Ukuran dokumen terlalu besar (maks 6MB): ${name}` };
      docCount++;
      if (docCount > MAX_DOCS) return { attachments: [], error: `Maksimal ${MAX_DOCS} dokumen per pesan.` };

      let text = "";
      try {
        if (mimeType === "application/pdf" || ext === ".pdf") {
          text = await extractPdfText(parsed.buffer);
        } else if (mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || ext === ".docx") {
          text = await extractDocxText(parsed.buffer);
        } else if (mimeType === "text/csv" || mimeType === "text/plain" || mimeType === "text/markdown" || mimeType === "application/json" || TEXT_EXT.has(ext)) {
          text = extractPlainText(parsed.buffer);
        } else {
          return { attachments: [], error: `Format dokumen tidak didukung: ${name}` };
        }
      } catch {
        return { attachments: [], error: `Gagal membaca isi file ${name}. Pastikan file tidak rusak.` };
      }

      if (!text.trim()) {
        return { attachments: [], error: `Tidak ada teks yang bisa dibaca dari ${name}.` };
      }

      attachments.push({ name, mimeType, kind: "document", text: truncateText(text, MAX_EXTRACTED_CHARS), bytes });
      continue;
    }

    return { attachments: [], error: `Format file tidak didukung: ${name}. Gunakan gambar, PDF, DOCX, TXT, atau CSV.` };
  }

  return { attachments };
}

