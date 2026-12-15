// src/features/document/utils/documentPreviewUtils.ts
export type OfficeViewerEngine = "office" | "google";

export interface OfficeViewerReadyInfo {
  viewerUrl: string;
  externalUrl: string;
  presignedUrl: string;
  engine: OfficeViewerEngine;
}

export const OFFICE_EXTS = [
  "doc",
  "docx",
  "ppt",
  "pptx",
  "xls",
  "xlsx",
  "odt",
  "odp",
  "ods",
  "rtf",
] as const;

export const PDF_EXTS = ["pdf"] as const;
export const IMAGE_EXTS = ["png", "jpg", "jpeg", "webp", "gif", "svg"] as const;
export const TEXT_EXTS = ["txt", "md", "csv", "json", "log"] as const;

export function normalizeExtension(ext?: string): string {
  return (ext || "").toLowerCase().replace(/^\./, "").trim();
}

export function isOfficeExtension(ext?: string): boolean {
  return (OFFICE_EXTS as readonly string[]).includes(normalizeExtension(ext));
}

export function isPdfExtension(ext?: string): boolean {
  return (PDF_EXTS as readonly string[]).includes(normalizeExtension(ext));
}

export function isImageExtension(ext?: string): boolean {
  return (IMAGE_EXTS as readonly string[]).includes(normalizeExtension(ext));
}

export function isTextExtension(ext?: string): boolean {
  return (TEXT_EXTS as readonly string[]).includes(normalizeExtension(ext));
}

export function isPreviewableExtension(ext?: string): boolean {
  const normalized = normalizeExtension(ext);
  return (
    isOfficeExtension(normalized) ||
    isPdfExtension(normalized) ||
    isImageExtension(normalized) ||
    isTextExtension(normalized)
  );
}

export function getFileBadgeStyle(ext?: string): string {
  const normalized = normalizeExtension(ext);
  if (["doc", "docx", "odt", "rtf"].includes(normalized)) {
    return "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800/60";
  }
  if (["ppt", "pptx", "odp"].includes(normalized)) {
    return "bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-800/60";
  }
  if (["xls", "xlsx", "ods", "csv"].includes(normalized)) {
    return "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/60";
  }
  if (normalized === "pdf") {
    return "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800/60";
  }
  if (isImageExtension(normalized)) {
    return "bg-purple-50 text-purple-600 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-800/60";
  }
  if (isTextExtension(normalized)) {
    return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700";
  }
  return "bg-[var(--bg-surface-2)] text-[var(--ink-2)] border-[var(--rule)]";
}

export function buildOfficeViewerUrl(
  presignedUrl: string,
  engine: OfficeViewerEngine,
): string {
  const encoded = encodeURIComponent(presignedUrl);
  if (engine === "google") {
    return `https://docs.google.com/gview?url=${encoded}&embedded=true`;
  }
  return `https://view.officeapps.live.com/op/embed.aspx?src=${encoded}`;
}

export function buildOfficeExternalUrl(
  presignedUrl: string,
  engine: OfficeViewerEngine,
): string {
  const encoded = encodeURIComponent(presignedUrl);
  if (engine === "google") {
    return `https://docs.google.com/gview?url=${encoded}`;
  }
  return `https://view.officeapps.live.com/op/view.aspx?src=${encoded}`;
}
