import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";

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
  xs: { container: "size-6", text: "text-[0.625rem]", status: "size-1.5", px: 24 },
  sm: { container: "size-8", text: "text-ui-caption", status: "size-2", px: 32 },
  md: { container: "size-9", text: "text-ui-subhead", status: "size-2.5", px: 36 },
  lg: { container: "size-10", text: "text-ui-subhead", status: "size-3", px: 40 },
  xl: { container: "size-14", text: "text-ui-title-2", status: "size-3.5", px: 56 },
  "2xl": { container: "size-20", text: "text-ui-large-title", status: "size-4", px: 80 },
};

const SHAPE_MAP: Record<AvatarShape, string> = {
  circle: "rounded-pill",
  rounded: "rounded-ui-control",
};

const STATUS_COLOR: Record<AvatarStatus, string> = {
  online: "bg-success",
  offline: "bg-ink-3",
  away: "bg-warning",
  busy: "bg-danger",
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
  const parts = rawParts.filter(
    (p) => !SUFFIXES.has(p.replace(/[.,]/g, "").toLowerCase()),
  );
  const list = parts.length > 0 ? parts : rawParts;
  if (list.length === 1) {
    return Array.from(list[0]).slice(0, 2).join("").toUpperCase();
  }
  return (firstGrapheme(list[0]) + firstGrapheme(list[list.length - 1])).toUpperCase();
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
          className={cn("size-full border border-hairline object-cover", shapeClass)}
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <span
          className={cn(
            "grid size-full place-items-center bg-surface-3 font-medium leading-none text-ink-2",
            shapeClass,
            sizes.text,
          )}
          aria-hidden={Boolean(alt || name)}
        >
          {initials}
        </span>
      )}

      {status && (
        <span
          className={cn(
            "absolute right-0 bottom-0 rounded-pill ring-2 ring-surface",
            sizes.status,
            STATUS_COLOR[status],
          )}
          aria-label={status}
        />
      )}
    </>
  );

  const wrapperClasses = cn(
    "relative inline-flex shrink-0 select-none overflow-visible",
    sizes.container,
    shapeClass,
    className,
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={alt ?? name ?? "Ảnh đại diện"}
        className={cn(
          wrapperClasses,
          "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
        )}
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
          className="-ml-2 rounded-pill ring-2 ring-surface first:ml-0"
        >
          <Avatar {...av} size={size} shape={shape} />
        </div>
      ))}
      {overflow > 0 && (
        <div
          className={cn(
            "-ml-2 flex items-center justify-center rounded-pill border border-hairline bg-canvas-subtle font-medium tabular-nums text-ink-2 ring-2 ring-surface",
            sizes.container,
            sizes.text,
          )}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
