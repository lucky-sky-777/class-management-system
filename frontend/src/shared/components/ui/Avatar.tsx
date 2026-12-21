import { useState, useMemo } from "react";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
type AvatarShape = "circle" | "rounded";
type AvatarStatus = "online" | "offline" | "away" | "busy";

interface AvatarProps {
  src?: string | null;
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
  { container: string; px: number; text: string; status: string }
> = {
  xs: { container: "w-6 h-6", px: 24, text: "text-[10px]", status: "w-1.5 h-1.5 border" },
  sm: { container: "w-8 h-8", px: 32, text: "text-xs", status: "w-2 h-2 border" },
  md: { container: "w-9 h-9", px: 36, text: "text-[13px]", status: "w-2.5 h-2.5 border-[1.5px]" },
  lg: { container: "w-11 h-11", px: 44, text: "text-sm", status: "w-3 h-3 border-2" },
  xl: { container: "w-16 h-16", px: 64, text: "text-lg", status: "w-3.5 h-3.5 border-2" },
  "2xl": { container: "w-20 h-20", px: 80, text: "text-xl", status: "w-4 h-4 border-2" },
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

const SUFFIXES = new Set(["JR", "SR", "II", "III", "IV"]);

function firstGrapheme(word: string): string {
  const segmenter =
    typeof Intl !== "undefined" && "Segmenter" in Intl
      ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
      : null;
  if (segmenter) {
    const first = segmenter.segment(word)[Symbol.iterator]().next();
    return first.done ? "" : first.value.segment;
  }
  return Array.from(word)[0] ?? "";
}

function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w && !SUFFIXES.has(w.toUpperCase().replace(/\./g, "")));
  if (words.length === 0) return "?";
  if (words.length === 1) {
    return Array.from(words[0]).slice(0, 2).join("").toUpperCase();
  }
  return (firstGrapheme(words[0]) + firstGrapheme(words[words.length - 1])).toUpperCase();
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
  const sizes = SIZE_MAP[size];
  const shapeClass = SHAPE_MAP[shape];
  const showImage = Boolean(src) && !imgError;

  const content = (
    <>
      {showImage ? (
        <img
          src={src!}
          alt={alt ?? name ?? "Ảnh đại diện"}
          width={sizes.px}
          height={sizes.px}
          loading="lazy"
          className={`w-full h-full object-cover ${shapeClass}`}
          onError={() => setImgError(true)}
        />
      ) : (
        <span
          className={`w-full h-full flex items-center justify-center font-medium bg-[var(--bg-surface-3)] text-[var(--ink-2)] ${shapeClass} ${sizes.text}`}
          aria-hidden="true"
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
    </>
  );

  const sharedClass = `relative inline-flex shrink-0 select-none overflow-hidden border border-[var(--rule)] ${sizes.container} ${shapeClass} ${className}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={alt ?? name ?? "Mở hồ sơ"}
        className={`${sharedClass} cursor-pointer transition-opacity hover:opacity-85 active:scale-[0.97]`}
      >
        {content}
      </button>
    );
  }

  return <span className={sharedClass}>{content}</span>;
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
          key={av.name ? `${av.name}-${i}` : i}
          className="-ml-2 first:ml-0 ring-2 ring-[var(--bg-surface)] rounded-full"
        >
          <Avatar {...av} size={size} shape={shape} />
        </div>
      ))}
      {overflow > 0 ? (
        <div
          className={`-ml-2 ring-2 ring-[var(--bg-surface)] rounded-full flex items-center justify-center bg-[var(--bg-surface-2)] text-[var(--ink-2)] font-medium tabular-nums ${sizes.container} ${sizes.text}`}
        >
          +{overflow}
        </div>
      ) : null}
    </div>
  );
}
