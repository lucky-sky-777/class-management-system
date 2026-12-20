import { useState, useMemo } from "react";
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

const SIZE_MAP: Record<AvatarSize, { container: string; text: string; status: string }> = {
  xs: { container: "size-6", text: "text-ui-caption", status: "size-1.5 border" },
  sm: { container: "size-8", text: "text-ui-caption", status: "size-2 border" },
  md: { container: "size-10", text: "text-ui-subhead", status: "size-2.5 border" },
  lg: { container: "size-12", text: "text-ui-headline", status: "size-3 border-2" },
  xl: { container: "size-16", text: "text-ui-title-2", status: "size-3.5 border-2" },
  "2xl": { container: "size-20", text: "text-ui-title-1", status: "size-4 border-2" },
};

const SHAPE_MAP: Record<AvatarShape, string> = {
  circle: "rounded-pill",
  rounded: "rounded-ui-card",
};

const STATUS_COLOR: Record<AvatarStatus, string> = {
  online: "bg-success",
  offline: "bg-ink-3",
  away: "bg-warning",
  busy: "bg-danger",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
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
  const isClickable = !!onClick;
  const showImage = src && !imgError;

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 select-none",
        sizes.container,
        shapeClass,
        isClickable && "cursor-pointer",
        className,
      )}
      onClick={onClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt ?? name ?? "avatar"}
          className={cn("size-full object-cover", shapeClass)}
          onError={() => setImgError(true)}
        />
      ) : (
        <span
          className={cn(
            "flex size-full items-center justify-center bg-surface-3 font-medium text-ink-2",
            shapeClass,
            sizes.text,
          )}
          aria-label={name ?? "avatar"}
        >
          {initials}
        </span>
      )}

      {status && (
        <span
          className={cn(
            "absolute bottom-0 right-0 rounded-pill border-surface",
            sizes.status,
            STATUS_COLOR[status],
          )}
          aria-label={status}
        />
      )}
    </span>
  );
}

interface AvatarGroupProps {
  avatars: Array<Pick<AvatarProps, "src" | "name" | "status">>;
  size?: AvatarSize;
  max?: number;
  shape?: AvatarShape;
}

export function AvatarGroup({ avatars, size = "md", max = 4, shape = "circle" }: AvatarGroupProps) {
  const visible = avatars.slice(0, max);
  const overflow = avatars.length - max;
  const sizes = SIZE_MAP[size];

  return (
    <div className="flex items-center">
      {visible.map((av, i) => (
        <div key={i} className="-ml-2 rounded-pill ring-2 ring-surface first:ml-0">
          <Avatar {...av} size={size} shape={shape} />
        </div>
      ))}
      {overflow > 0 && (
        <div
          className={cn(
            "-ml-2 flex items-center justify-center rounded-pill bg-surface-3 font-medium text-ink-2 ring-2 ring-surface",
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
