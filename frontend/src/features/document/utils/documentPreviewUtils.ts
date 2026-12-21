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
    return "bg-info/12 text-info-text";
  }
  if (["ppt", "pptx", "odp"].includes(normalized)) {
    return "bg-warning/14 text-warning-text";
  }
  if (["xls", "xlsx", "ods", "csv"].includes(normalized)) {
    return "bg-success/12 text-success-text";
  }
  if (normalized === "pdf") {
    return "bg-danger/12 text-danger-text";
  }
  return "bg-ink/6 text-ink-2";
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
