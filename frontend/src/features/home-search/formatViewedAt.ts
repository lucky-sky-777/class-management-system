export function formatViewedAt(viewedAt?: string, nowMs = Date.now()): string {
  if (!viewedAt) return "";
  const timestamp = Date.parse(viewedAt);
  if (Number.isNaN(timestamp)) return "";

  const diffMs = Math.max(0, nowMs - timestamp);
  if (diffMs < 60_000) return "Vừa xong";
  if (diffMs < 3_600_000) return `${Math.floor(diffMs / 60_000)} phút trước`;
  if (diffMs < 86_400_000) return `${Math.floor(diffMs / 3_600_000)} giờ trước`;
  if (diffMs < 2 * 86_400_000) return "Hôm qua";
  if (diffMs < 7 * 86_400_000) return `${Math.floor(diffMs / 86_400_000)} ngày trước`;

  return new Intl.DateTimeFormat("vi-VN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(timestamp));
}
