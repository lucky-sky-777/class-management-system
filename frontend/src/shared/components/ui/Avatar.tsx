import { useState, useMemo } from "react";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
type AvatarShape = "circle" | "rounded";
type AvatarStatus = "online" | "offline" | "away" | "busy";

interface AvatarProps {
  src?: string;
  name?: string;
  size?: AvatarSize;
  shape?: AvatarShape;
  status?: AvatarStatus;
  alt?: string;
  onClick?: () => void;
  className?: string;
}

const SIZE_MAP: Record<
  AvatarSize,
  { container: string; text: string; status: string }
> = {
  xs: { container: "w-6 h-6", text: "text-[10px]", status: "w-1.5 h-1.5 border" },
  sm: { container: "w-8 h-8", text: "text-[11px]", status: "w-2 h-2 border" },
  md: { container: "w-10 h-10", text: "text-[13px]", status: "w-2.5 h-2.5 border-[1.5px]" },
  lg: { container: "w-12 h-12", text: "text-[15px]", status: "w-3 h-3 border-2" },
  xl: { container: "w-16 h-16", text: "text-lg", status: "w-3.5 h-3.5 border-2" },
  "2xl": { container: "w-20 h-20", text: "text-xl", status: "w-4 h-4 border-2" },
};

const SHAPE_MAP: Record<AvatarShape, string> = {
  circle: "rounded-full",
  rounded: "rounded-[12px]",
};

const STATUS_COLOR: Record<AvatarStatus, string> = {
  online: "bg-[var(--green)]",
  offline: "bg-[var(--ink-4)]",
  away: "bg-[var(--amber)]",
  busy: "bg-[var(--red)]",
};

/** Restrained neutral/soft academic palette — no jarring neon circles */
const PALETTE = [
  "bg-[#ECEEF2] text-[#334155] dark:bg-[#232730] dark:text-[#CBD5E1]",
  "bg-[#EBF2FA] text-[#1E40AF] dark:bg-[#1E293B] dark:text-[#93C5FD]",
  "bg-[#EFEFF4] text-[#3F3F46] dark:bg-[#27272A] dark:text-[#D4D4D8]",
  "bg-[#EAF3EE] text-[#166534] dark:bg-[#182921] dark:text-[#86EFAC]",
  "bg-[#F4EFEA] text-[#57534E] dark:bg-[#292524] dark:text-[#D6D3D1]",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getColorIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % PALETTE.length;
}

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
    () => (name ? PALETTE[getColorIndex(name)] : PALETTE[0]),
    [name],
  );

  const sizes = SIZE_MAP[size];
  const shapeClass = SHAPE_MAP[shape];
  const showImage = Boolean(src && !imgError);

  return (
    <span
      className={`relative inline-flex shrink-0 select-none ${sizes.container} ${shapeClass} ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt ?? name ?? "Ảnh đại diện"}
          className={`w-full h-full object-cover border border-[var(--rule)] ${shapeClass}`}
          onError={() => setImgError(true)}
          loading="lazy"
        />
      ) : (
        <span
          className={`w-full h-full flex items-center justify-center font-semibold border border-[var(--rule)] ${shapeClass} ${colorClass} ${sizes.text}`}
          aria-label={name ?? "Ảnh đại diện"}
        >
          {initials}
        </span>
      )}

      {status ? (
        <span
          className={`absolute bottom-0 right-0 rounded-full border-[var(--bg-surface)] ${sizes.status} ${STATUS_COLOR[status]}`}
          aria-label={status}
        />
      ) : null}
    </span>
  );
}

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
      {overflow > 0 ? (
        <div
          className={`-ml-2 ring-2 ring-[var(--bg-surface)] rounded-full flex items-center justify-center bg-[var(--bg-surface-2)] text-[var(--ink-2)] font-medium border border-[var(--rule)] tabular-nums ${sizes.container} ${sizes.text}`}
        >
          +{overflow}
        </div>
      ) : null}
    </div>
  );
}
