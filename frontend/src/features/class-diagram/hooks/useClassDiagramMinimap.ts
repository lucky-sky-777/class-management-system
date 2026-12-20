import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as htmlToImage from "html-to-image";
import type { ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import type { ClassDiagramData } from "@features/class-diagram/types";

interface UseClassDiagramMinimapOptions {
  data: ClassDiagramData | null;
  perspective: "student" | "teacher";
}

export const useClassDiagramMinimap = ({
  data,
  perspective,
}: UseClassDiagramMinimapOptions) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const viewBoxRef = useRef<HTMLDivElement>(null);
  const minimapRef = useRef<HTMLDivElement>(null);
  const transformComponentRef = useRef<ReactZoomPanPinchRef | null>(null);
  const isDraggingMinimap = useRef(false);
  const rafRef = useRef<number | null>(null);
  const currentMapState = useRef({ scale: 0.55, x: 0, y: 0 });

  const [minimapImg, setMinimapImg] = useState<string | null>(null);
  const [showMinimap, setShowMinimap] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true,
  );

  // Key based on structural layout rather than attendance clicks so toggling attendance doesn't re-capture PNG
  const layoutKey = useMemo(() => {
    if (!data) return "";
    return `${perspective}:${data.groups
      .map((g) => `${g.groupId}:${g.desks.map((d) => d.positions.length).join(",")}`)
      .join("|")}`;
  }, [data, perspective]);

  const captureMinimap = useCallback(async () => {
    if (!contentRef.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(contentRef.current, {
        quality: 0.9,
        pixelRatio: 1.0,
        skipFonts: true,
        cacheBust: false,
        filter: (node) => node.tagName !== "IMG",
      });
      setMinimapImg(dataUrl);
    } catch (error) {
      console.error("Lỗi khi kết xuất ảnh sơ đồ thu nhỏ:", error);
    }
  }, []);

  useEffect(() => {
    if (!showMinimap || !layoutKey) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      if (!cancelled) captureMinimap();
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [showMinimap, layoutKey, captureMinimap]);

  const updateViewBoxDirect = useCallback(() => {
    if (!contentRef.current || !wrapperRef.current || !viewBoxRef.current) return;
    const viewportEl = wrapperRef.current.firstElementChild as HTMLElement | null;
    if (!viewportEl) return;

    const viewportRect = viewportEl.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();
    if (contentRect.width === 0 || contentRect.height === 0) return;

    const leftPct = ((viewportRect.left - contentRect.left) / contentRect.width) * 100;
    const topPct = ((viewportRect.top - contentRect.top) / contentRect.height) * 100;
    const widthPct = (viewportRect.width / contentRect.width) * 100;
    const heightPct = (viewportRect.height / contentRect.height) * 100;

    viewBoxRef.current.style.left = `${leftPct}%`;
    viewBoxRef.current.style.top = `${topPct}%`;
    viewBoxRef.current.style.width = `${widthPct}%`;
    viewBoxRef.current.style.height = `${heightPct}%`;
  }, []);

  const handleTransformed = useCallback(() => {
    const state = transformComponentRef.current?.state;
    if (state) {
      currentMapState.current = {
        scale: state.scale,
        x: state.positionX,
        y: state.positionY,
      };
    }
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      updateViewBoxDirect();
      rafRef.current = null;
    });
  }, [updateViewBoxDirect]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (!data || !minimapImg || !showMinimap) return;
    const timer = setTimeout(updateViewBoxDirect, 60);
    return () => clearTimeout(timer);
  }, [data, minimapImg, showMinimap, updateViewBoxDirect]);

  const createMinimapHandlers = useCallback(
    (
      setTransform: (
        positionX: number,
        positionY: number,
        scale: number,
        animationTime?: number,
      ) => void,
    ) => {
      const updateMapFromMinimap = (e: React.PointerEvent<HTMLDivElement>) => {
        const minimapEl = minimapRef.current;
        if (!contentRef.current || !wrapperRef.current || !minimapEl) return;

        const imgEl = minimapEl.querySelector("img");
        if (!imgEl) return;
        const rect = imgEl.getBoundingClientRect();

        const xPct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const yPct = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

        const viewportEl = wrapperRef.current.firstElementChild as HTMLElement | null;
        if (!viewportEl) return;
        const viewportRect = viewportEl.getBoundingClientRect();

        const scale = currentMapState.current.scale;
        const scaledContentW = contentRef.current.offsetWidth * scale;
        const scaledContentH = contentRef.current.offsetHeight * scale;

        const newX = -((xPct - viewportRect.width / (2 * scaledContentW)) * scaledContentW);
        const newY = -((yPct - viewportRect.height / (2 * scaledContentH)) * scaledContentH);

        setTransform(newX, newY, scale, 0);
      };

      return {
        onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
          e.stopPropagation();
          isDraggingMinimap.current = true;
          minimapRef.current?.setPointerCapture(e.pointerId);
          updateMapFromMinimap(e);
        },
        onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
          if (!isDraggingMinimap.current) return;
          updateMapFromMinimap(e);
        },
        onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
          isDraggingMinimap.current = false;
          minimapRef.current?.releasePointerCapture(e.pointerId);
        },
      };
    },
    [],
  );

  return {
    wrapperRef,
    contentRef,
    viewBoxRef,
    minimapRef,
    transformComponentRef,
    minimapImg,
    showMinimap,
    setShowMinimap,
    handleTransformed,
    createMinimapHandlers,
  };
};
