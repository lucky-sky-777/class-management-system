import React from "react";

interface ClassDiagramMinimapProps {
  minimapRef: React.RefObject<HTMLDivElement | null>;
  viewBoxRef: React.RefObject<HTMLDivElement | null>;
  minimapImg: string;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
}

export const ClassDiagramMinimap = ({
  minimapRef,
  viewBoxRef,
  minimapImg,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: ClassDiagramMinimapProps) => {
  return (
    <div
      ref={minimapRef}
      role="region"
      aria-label="Sơ đồ lớp thu nhỏ"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={(e) => e.stopPropagation()}
      className="absolute right-3 bottom-3 z-10 w-32 cursor-move select-none overflow-hidden rounded-lg border border-border bg-surface shadow-md sm:w-40"
      style={{ touchAction: "none" }}
    >
      <img
        src={minimapImg}
        alt="Bản xem trước sơ đồ lớp"
        className="block h-auto w-full bg-surface-subtle opacity-80"
      />
      <div
        ref={viewBoxRef}
        className="pointer-events-none absolute bg-accent/10 shadow-[0_0_0_9999px_var(--ws-scrim)] outline outline-1 outline-accent"
      />
    </div>
  );
};
