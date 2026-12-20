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
      className="popover-surface origin-bottom-right absolute bottom-3 right-3 z-10 w-32 sm:w-40 bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[var(--r-lg)] shadow-[var(--shadow-lg)] overflow-hidden cursor-move select-none"
      style={{ touchAction: "none" }}
    >
      <img
        src={minimapImg}
        alt="Bản xem trước sơ đồ lớp"
        className="block w-full h-auto opacity-75 bg-[var(--bg-paper)]"
      />
      <div
        ref={viewBoxRef}
        className="absolute outline outline-[1.5px] outline-[var(--primary)] bg-[var(--primary)]/10 shadow-[0_0_0_9999px_rgba(0,0,0,0.32)] pointer-events-none"
      />
    </div>
  );
};
