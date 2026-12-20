import { useMemo, useState } from "react";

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
  { container: string; text: string; status: string; px: number }
> = {
  xs: { container: "w-6 h-6", text: "text-[10px]", status: "w-1.5 h-1.5 border", px: 24 },
  sm: { container: "w-8 h-8", text: "text-xs", status: "w-2 h-2 border", px: 32 },
  md: { container: "w-10 h-10", text: "text-sm", status: "w-2.5 h-2.5 border-[1.5px]", px: 40 },
  lg: { container: "w-12 h-12", text: "text-base", status: "w-3 h-3 border-2", px: 48 },
  xl: { container: "w-16 h-16", text: "text-xl", status: "w-3.5 h-3.5 border-2", px: 64 },
  "2xl": { container: "w-20 h-20", text: "text-2xl", status: "w-4 h-4 border-2", px: 80 },
};

const SHAPE_MAP: Record<AvatarShape, string> = {
  circle: "rounded-full",
  rounded: "rounded-xl",
};

const STATUS_COLOR: Record<AvatarStatus, string> = {
  online: "bg-emerald-500",
  offline: "bg-slate-400",
  away: "bg-amber-400",
  busy: "bg-rose-500",
};

const SUFFIXES = new Set(["jr", "sr", "ii", "iii", "iv", "v"]);

function firstGrapheme(str: string): string {
  if (!str) return "";
  try {
    if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
      const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
      for (const item of segmenter.segment(str)) {
        return item.segment;
      }
    }
  } catch {
    // fallback below
  }
  return Array.from(str)[0] ?? "";
}

function getInitials(name: string): string {
  const rawParts = name.trim().split(/\s+/).filter(Boolean);
  if (rawParts.length === 0) return "?";

  // Remove common generational suffixes when extracting initials
  const parts = rawParts.filter((p) => !SUFFIXES.has(p.replace(/[.,]/g, "").toLowerCase()));
  const list = parts.length > 0 ? parts : rawParts;

  if (list.length === 1) {
    const segs = Array.from(list[0]);
    return segs.slice(0, 2).join("").toUpperCase();
  }
  return (firstGrapheme(list[0]) + firstGrapheme(list[list.length - 1])).toUpperCase();
}

const PALETTE = [
  "bg-blue-600 text-white",
  "bg-indigo-600 text-white",
  "bg-sky-600 text-white",
  "bg-teal-600 text-white",
  "bg-emerald-600 text-white",
  "bg-amber-600 text-white",
  "bg-rose-600 text-white",
  "bg-violet-600 text-white",
  "bg-cyan-600 text-white",
  "bg-slate-600 text-white",
];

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
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const initials = useMemo(() => (name ? getInitials(name) : "?"), [name]);
  const colorClass = useMemo(
    () => (name ? PALETTE[getColorIndex(name)] : "bg-slate-400 text-white"),
    [name],
  );

  const sizes = SIZE_MAP[size];
  const shapeClass = SHAPE_MAP[shape];
  const showImage = Boolean(src) && failedSrc !== src;

  const content = (
    <>
      {showImage ? (
        <img
          src={src}
          alt={alt ?? name ?? "Ảnh đại diện"}
          width={sizes.px}
          height={sizes.px}
          loading="lazy"
          className={`w-full h-full object-cover ${shapeClass}`}
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <span
          className={`w-full h-full flex items-center justify-center font-semibold leading-none ${shapeClass} ${colorClass} ${sizes.text}`}
          aria-hidden={Boolean(alt || name)}
        >
          {initials}
        </span>
      )}

      {status && (
        <span
          className={`absolute bottom-0 right-0 rounded-full border-[var(--bg-surface)] ${sizes.status} ${STATUS_COLOR[status]}`}
          aria-label={status}
        />
      )}
    </>
  );

  const wrapperClasses = [
    "relative inline-flex shrink-0 select-none overflow-visible",
    sizes.container,
    shapeClass,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={alt ?? name ?? "Ảnh đại diện"}
        className={`${wrapperClasses} cursor-pointer transition-transform duration-150 ease-[var(--ease-out)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-surface)]`}
      >
        {content}
      </button>
    );
  }

  return (
    <span className={wrapperClasses} role="img" aria-label={alt ?? name ?? "Ảnh đại diện"}>
      {content}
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
          key={`${av.name ?? "u"}-${i}`}
          className="-ml-2 first:ml-0 ring-2 ring-[var(--bg-surface)] rounded-full"
        >
          <Avatar {...av} size={size} shape={shape} />
        </div>
      ))}
      {overflow > 0 && (
        <div
          className={`-ml-2 ring-2 ring-[var(--bg-surface)] rounded-full flex items-center justify-center bg-[var(--bg-surface-2)] text-[var(--ink-2)] font-semibold tabular-nums ${sizes.container} ${sizes.text}`}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
