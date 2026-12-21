import React from "react";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 28,
  className = "",
}) => (
  <span
    aria-hidden="true"
    style={{ width: size, height: size }}
    className={`inline-flex items-center justify-center rounded-[8px] bg-[var(--ink-1)] text-[var(--bg-surface)] font-semibold tracking-tight select-none shrink-0 ${className}`}
  >
    <span style={{ fontSize: Math.round(size * 0.52), lineHeight: 1 }}>S</span>
  </span>
);
