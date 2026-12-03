import { useState, useMemo } from "react";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
type AvatarShape = "circle" | "rounded";
type AvatarStatus = "online" | "offline" | "away" | "busy";

interface AvatarProps {
  /** Hiển thị ảnh từ URL */
  src?: string;
  /** Tên người dùng — dùng để tạo initials và màu nền khi không có ảnh */
  name?: string;
  /** Kích thước avatar */
  size?: AvatarSize;
  /** Hình dạng avatar */
  shape?: AvatarShape;
  /** Trạng thái hoạt động */
  status?: AvatarStatus;
  /** Alt text cho ảnh */
  alt?: string;
  /** Callback khi click */
  onClick?: () => void;
  /** Custom className */
  className?: string;
}

const SIZE_MAP: Record<
  AvatarSize,
  { container: string; text: string; status: string }
> = {
  xs: { container: "w-6 h-6", text: "text-[10px]", status: "w-1.5 h-1.5 border" },
  sm: { container: "w-8 h-8", text: "text-xs", status: "w-2 h-2 border" },
  md: { container: "w-10 h-10", text: "text-sm", status: "w-2.5 h-2.5 border-[1.5px]" },
  lg: { container: "w-12 h-12", text: "text-base", status: "w-3 h-3 border-2" },
  xl: { container: "w-16 h-16", text: "text-xl", status: "w-3.5 h-3.5 border-2" },
  "2xl": { container: "w-20 h-20", text: "text-2xl", status: "w-4 h-4 border-2" },
};

const SHAPE_MAP: Record<AvatarShape, string> = {
  circle: "rounded-full",
  rounded: "rounded-[var(--r-lg)]",
};

const STATUS_COLOR: Record<AvatarStatus, string> = {
  online: "bg-emerald-500",
  offline: "bg-slate-400",
  away: "bg-amber-500",
  busy: "bg-red-500",
};

/** Tạo initials từ tên (tối đa 2 ký tự) */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Hash tên → index màu nhất quán */
function getColorIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % PALETTE.length;
}

const PALETTE = [
  "bg-blue-600 text-white",
  "bg-sky-600 text-white",
  "bg-teal-600 text-white",
  "bg-emerald-600 text-white",
  "bg-amber-600 text-white",
  "bg-rose-600 text-white",
  "bg-cyan-600 text-white",
  "bg-slate-700 text-white",
];

export function Avatar({
  src,
  name,
  size = "md",
  shape = "circle",
  status,
  alt,
  onClick,
  className = "",
}: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  const initials = useMemo(() => (name ? getInitials(name) : "?"), [name]);
  const colorClass = useMemo(
    () =>
      name
        ? PALETTE[getColorIndex(name)]
        : "bg-[var(--bg-surface-3)] text-[var(--ink-2)]",
    [name],
  );

  const sizes = SIZE_MAP[size];
  const shapeClass = SHAPE_MAP[shape];
  const isClickable = !!onClick;
  const showImage = Boolean(src) && !imgError;

  return (
    <span
      className={[
        "relative inline-flex shrink-0 select-none",
        sizes.container,
        shapeClass,
        isClickable ? "cursor-pointer" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={onClick}
      onKeyDown={
        isClickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt ?? name ?? "avatar"}
          className={["w-full h-full object-cover", shapeClass].join(" ")}
          onError={() => setImgError(true)}
        />
      ) : (
        <span
          className={[
            "w-full h-full flex items-center justify-center font-semibold",
            shapeClass,
            colorClass,
            sizes.text,
          ].join(" ")}
          aria-label={name ?? "avatar"}
        >
          {initials}
        </span>
      )}

      {status && (
        <span
          className={[
            "absolute bottom-0 right-0 rounded-full border-[var(--bg-surface)]",
            sizes.status,
            STATUS_COLOR[status],
          ].join(" ")}
          aria-label={status}
        />
      )}
    </span>
  );
}

// ─── AvatarGroup ───────────────────────────────────────────────────────────

interface AvatarGroupProps {
  avatars: Array<Pick<AvatarProps, "src" | "name" | "status">>;
  size?: AvatarSize;
  max?: number;
  shape?: AvatarShape;
}

export function AvatarGroup({
  avatars,
  size = "md",
  max = 4,
  shape = "circle",
}: AvatarGroupProps) {
  const visible = avatars.slice(0, max);
  const overflow = avatars.length - max;
  const sizes = SIZE_MAP[size];

  return (
    <div className="flex items-center">
      {visible.map((av, i) => (
        <div
          key={i}
          className="-ml-2 first:ml-0 ring-2 ring-[var(--bg-surface)] rounded-full"
        >
          <Avatar {...av} size={size} shape={shape} />
        </div>
      ))}
      {overflow > 0 && (
        <div
          className={[
            "-ml-2 ring-2 ring-[var(--bg-surface)] rounded-full flex items-center justify-center",
            "bg-[var(--bg-surface-2)] text-[var(--ink-2)] font-semibold tabular-nums",
            sizes.container,
            sizes.text,
          ].join(" ")}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
