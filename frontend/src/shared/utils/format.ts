const rtf = new Intl.RelativeTimeFormat("vi", { numeric: "auto" });
const dateFmt = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const dateTimeFmt = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const numberFmt = new Intl.NumberFormat("vi-VN");

/**
 * Formats an ISO timestamp or date string into concise Vietnamese format.
 * Never leaks raw ISO strings like "2026-12-02T11:20:00Z" into the UI.
 */
export function formatDate(value?: string | Date | null): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value : "—";
  }
  return dateFmt.format(date);
}

export function formatDateTime(value?: string | Date | null): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value : "—";
  }
  return dateTimeFmt.format(date);
}

export function formatRelativeDate(value?: string | Date | null): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value : "—";
  }
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return "Vừa xong";
  if (abs < 3600) return rtf.format(Math.round(diffSeconds / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diffSeconds / 3600), "hour");
  if (abs < 86400 * 14) return rtf.format(Math.round(diffSeconds / 86400), "day");
  return dateFmt.format(date);
}

export function formatNumber(value?: number | null): string {
  return numberFmt.format(value ?? 0);
}

export function formatCompactNumber(value?: number | null): string {
  const n = value ?? 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return numberFmt.format(n);
}

/**
 * Normalizes a document title so extension isn't duplicated or ugly.
 */
export function getExtLabel(ext?: string | null): string {
  const clean = (ext || "").replace(/^\./, "").toLowerCase();
  if (!clean) return "FILE";
  if (clean === "docx" || clean === "doc") return "WORD";
  if (clean === "pptx" || clean === "ppt") return "SLIDE";
  if (clean === "xlsx" || clean === "xls") return "EXCEL";
  return clean.toUpperCase();
}
