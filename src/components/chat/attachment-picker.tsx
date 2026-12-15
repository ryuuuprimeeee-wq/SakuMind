"use client";

import { Paperclip, X } from "lucide-react";
import { useRef } from "react";
import type { ChatAttachment } from "@/lib/data/content";
import { cn } from "@/lib/utils";

const MAX_ATTACHMENTS = 5;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_DOC_BYTES = 4 * 1024 * 1024; // keep JSON/base64 payload under serverless body limits
const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_DOC_MIME = new Set([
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
const ALLOWED_DOC_EXT = new Set([".pdf", ".docx", ".doc", ".xlsx", ".xls", ".pptx", ".ppt", ".txt", ".csv", ".md", ".json"]);

function extOf(name: string) {
  const m = name.toLowerCase().match(/\.[a-z0-9]+$/);
  return m?.[0] ?? "";
}

async function readFileAsAttachment(file: File): Promise<ChatAttachment> {
  const mimeType = file.type.toLowerCase();
  const ext = extOf(file.name);
  const isImage = ALLOWED_IMAGE_MIME.has(mimeType) || [".jpg", ".jpeg", ".png", ".webp"].includes(ext);
  const isDoc = ALLOWED_DOC_MIME.has(mimeType) || ALLOWED_DOC_EXT.has(ext);
  if (!isImage && !isDoc) throw new Error("Format file tidak didukung. Gunakan gambar, PDF, DOCX, XLSX/XLS, PPTX, TXT, CSV, MD, atau JSON.");
  if (ext === ".doc" || ext === ".ppt") throw new Error(`Format ${ext} (format lama) belum didukung untuk ekstraksi otomatis. Simpan sebagai ${ext === ".doc" ? ".docx/PDF" : ".pptx/PDF"} lalu unggah ulang.`);
  if (isImage && file.size > MAX_IMAGE_BYTES) throw new Error(`Ukuran ${file.name} terlalu besar (maks 4MB).`);
  if (isDoc && file.size > MAX_DOC_BYTES) throw new Error(`Ukuran ${file.name} terlalu besar (maks 4MB).`);
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.readAsDataURL(file);
  });
  if (!dataUrl.startsWith("data:")) throw new Error("File tidak valid.");
  const normalizedMime = mimeType || (ext === ".pdf" ? "application/pdf" : ext === ".docx" ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : ext === ".xlsx" ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" : ext === ".pptx" ? "application/vnd.openxmlformats-officedocument.presentationml.presentation" : ext === ".csv" ? "text/csv" : ext === ".txt" ? "text/plain" : ext === ".md" ? "text/markdown" : ext === ".json" ? "application/json" : "application/octet-stream");
  return { name: file.name || "file", mimeType: normalizedMime, dataUrl };
}

export async function pickAttachments(files: FileList | File[], currentCount: number): Promise<ChatAttachment[]> {
  const list = Array.from(files);
  const remaining = MAX_ATTACHMENTS - currentCount;
  if (remaining <= 0) throw new Error(`Maksimal ${MAX_ATTACHMENTS} lampiran per pesan.`);
  const selected = list.slice(0, remaining);
  return Promise.all(selected.map(readFileAsAttachment));
}

export function AttachmentButton({
  disabled,
  onFiles,
  className,
}: {
  disabled?: boolean;
  onFiles: (files: FileList) => void;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept="image/png,image/jpeg,image/webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.md,.json,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain,text/csv,text/markdown,application/json"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files);
          e.currentTarget.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => ref.current?.click()}
        disabled={disabled}
        className={cn("inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2.5 text-[10px] font-medium text-faint transition-colors hover:text-muted disabled:opacity-50", className)}
        aria-label="Upload file"
        title="Upload gambar atau dokumen"
      >
        <Paperclip className="size-3.5" />
        Upload
      </button>
    </>
  );
}

export function AttachmentPreview({
  attachments,
  onRemove,
}: {
  attachments: ChatAttachment[];
  onRemove: (index: number) => void;
}) {
  if (attachments.length === 0) return null;
  return (
    <div className="mb-2 flex flex-wrap gap-2 px-1 pt-1">
      {attachments.map((att, i) => {
        const isImage = att.mimeType.startsWith("image/");
        const ext = att.name.split(".").pop() || "file";
        return (
          <div key={`${att.name}-${i}`} className="group relative">
            {isImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={att.dataUrl} alt={att.name} className="h-16 w-16 rounded-lg border border-white/[0.1] object-cover" />
            ) : (
              <div className="flex h-16 min-w-[120px] max-w-[180px] items-center rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 pr-6">
                <span className="min-w-0">
                  <span className="block truncate text-[10px] text-muted">{att.name}</span>
                  <span className="mt-0.5 block text-[8px] uppercase tracking-wide text-faint">{ext} • siap</span>
                </span>
              </div>
            )}
            <button
              type="button"
              onClick={() => onRemove(i)}
              className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-[#1a1a22] border border-white/10 text-muted hover:text-ink"
              aria-label={`Hapus ${att.name}`}
            >
              <X className="size-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
