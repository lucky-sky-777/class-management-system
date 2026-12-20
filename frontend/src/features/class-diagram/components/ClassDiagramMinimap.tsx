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
      className="absolute right-3 bottom-3 z-raised w-32 cursor-move select-none overflow-hidden rounded-ui-control bg-surface shadow-elev-2 sm:w-40"
      style={{ touchAction: "none" }}
    >
      <img
        src={minimapImg}
        alt="Bản xem trước sơ đồ lớp"
        className="block h-auto w-full bg-canvas-subtle opacity-75"
      />
      <div
        ref={viewBoxRef}
        className="pointer-events-none absolute bg-accent/10 shadow-[0_0_0_9999px_var(--lg-scrim)] outline outline-1 outline-accent-strong" // lg-audit-ignore: minimap viewport mask
      />
    </div>
  );
};
