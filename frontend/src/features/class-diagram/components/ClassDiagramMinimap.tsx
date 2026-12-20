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
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="absolute bottom-6 right-6 z-10 w-36 bg-[var(--bg-surface)] border-2 border-[var(--rule-md)] rounded-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 cursor-move select-none"
      style={{ touchAction: "none" }}
    >
      <img
        src={minimapImg}
        alt="Sơ đồ lớp thu nhỏ"
        className="block w-full h-auto opacity-60 bg-[var(--bg-paper)]"
      />
      <div
        ref={viewBoxRef}
        className="absolute outline outline-[1.5px] outline-blue-500 bg-blue-500/10 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]"
      />
    </div>
  );
};
