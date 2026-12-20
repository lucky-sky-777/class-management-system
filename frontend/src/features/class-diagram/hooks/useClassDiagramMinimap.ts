import { useCallback, useEffect, useRef, useState } from "react";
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
  const currentMapState = useRef({ scale: 0.4, x: 0, y: 0 });

  const [minimapImg, setMinimapImg] = useState<string | null>(null);
  const [showMinimap, setShowMinimap] = useState(true);

  const captureMinimap = useCallback(async () => {
    if (!contentRef.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(contentRef.current, {
        quality: 1.0,
        pixelRatio: 1.0,
        skipFonts: false,
        cacheBust: true,
        filter: (node) => node.tagName !== "IMG",
      });
      setMinimapImg(dataUrl);
    } catch (error) {
      console.error("Lỗi khi kết xuất ảnh sơ đồ thu nhỏ:", error);
    }
  }, []);

  useEffect(() => {
    if (!data) return;
    const timer = setTimeout(() => captureMinimap(), 600);
    return () => clearTimeout(timer);
  }, [data, perspective, captureMinimap]);

  const updateViewBoxDirect = useCallback(() => {
    if (!contentRef.current || !wrapperRef.current || !viewBoxRef.current) return;

    const viewportEl = wrapperRef.current.firstElementChild as HTMLElement | null;
    if (!viewportEl) return;

    const viewportRect = viewportEl.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();

    const relativeLeft = viewportRect.left - contentRect.left;
    const relativeTop = viewportRect.top - contentRect.top;

    const leftPct = contentRect.width > 0 ? (relativeLeft / contentRect.width) * 100 : 0;
    const topPct = contentRect.height > 0 ? (relativeTop / contentRect.height) * 100 : 0;
    const widthPct = contentRect.width > 0 ? (viewportRect.width / contentRect.width) * 100 : 0;
    const heightPct = contentRect.height > 0 ? (viewportRect.height / contentRect.height) * 100 : 0;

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
    updateViewBoxDirect();
  }, [updateViewBoxDirect]);

  useEffect(() => {
    if (!data || !minimapImg) return;
    const timer = setTimeout(() => {
      updateViewBoxDirect();
    }, 60);
    return () => clearTimeout(timer);
  }, [data, minimapImg, updateViewBoxDirect]);

  const createMinimapHandlers = (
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

      let xPct = (e.clientX - rect.left) / rect.width;
      let yPct = (e.clientY - rect.top) / rect.height;

      xPct = Math.max(0, Math.min(1, xPct));
      yPct = Math.max(0, Math.min(1, yPct));

      const viewportEl = wrapperRef.current.firstElementChild as HTMLElement | null;
      if (!viewportEl) return;
      const viewportRect = viewportEl.getBoundingClientRect();

      const scale = currentMapState.current.scale;
      const contentW = contentRef.current.offsetWidth;
      const contentH = contentRef.current.offsetHeight;

      const scaledContentW = contentW * scale;
      const scaledContentH = contentH * scale;

      const viewBoxWidthPct = viewportRect.width / scaledContentW;
      const viewBoxHeightPct = viewportRect.height / scaledContentH;
      const leftPct = xPct - viewBoxWidthPct / 2;
      const topPct = yPct - viewBoxHeightPct / 2;

      const newX = -(leftPct * scaledContentW);
      const newY = -(topPct * scaledContentH);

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
  };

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
