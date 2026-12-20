import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import * as htmlToImage from "html-to-image";
import {
  Badge,
  Button,
  Icons,
  SegmentedControl,
  SmartLink,
  ToolbarButton,
  ToolbarGroup,
  UICard,
} from "@/components/lg";
import { useClassDiagram } from "@features/classDiagram/hooks/useClassDiagram";
import { Group } from "@features/classDiagram/pages/Group";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { cn } from "@/lib/cn";

export const ClassDiagram = () => {
  const { classId } = useParams();
  const [mode, setMode] = useState<"view" | "attendance" | "setup">("view");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [perspective, setPerspective] = useState<"student" | "teacher">("student");
  const isTeacherView = perspective === "teacher";

  const {
    data,
    unseatedMembers,
    isLoading,
    shuffle,
    assignSeat,
    markAttendance,
  } = useClassDiagram(classId!, mode);

  // --- LOGIC MINIMAP ---
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [minimapImg, setMinimapImg] = useState<string | null>(null);
  const [showMinimap, setShowMinimap] = useState(true);
  const viewBoxRef = useRef<HTMLDivElement>(null);
  const minimapRef = useRef<HTMLDivElement>(null);
  const isDraggingMinimap = useRef(false);
  const currentMapState = useRef({ scale: 0.4, x: 0, y: 0 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const transformComponentRef = useRef<any>(null);

  const captureMinimap = async () => {
    if (contentRef.current) {
      try {
        const dataUrl = await htmlToImage.toPng(contentRef.current, {
          quality: 1.0,
          pixelRatio: 1.0,
          skipFonts: false,
          cacheBust: true,
          filter: (node) => {
            if (node.tagName === "IMG") return false;
            return true;
          },
        });
        setMinimapImg(dataUrl);
      } catch (error) {
        console.error("Lỗi khi kết xuất ảnh sơ đồ thu nhỏ:", error);
      }
    }
  };

  useEffect(() => {
    if (data) {
      const timer = setTimeout(() => captureMinimap(), 600);
      return () => clearTimeout(timer);
    }
  }, [data, perspective]);

  const updateViewBoxDirect = useCallback(() => {
    if (!contentRef.current || !wrapperRef.current || !viewBoxRef.current) return;

    const viewportEl = wrapperRef.current.firstElementChild as HTMLElement;
    if (!viewportEl) return;

    const viewportRect = viewportEl.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();

    const relativeLeft = viewportRect.left - contentRect.left;
    const relativeTop = viewportRect.top - contentRect.top;

    const leftPct = contentRect.width > 0 ? (relativeLeft / contentRect.width) * 100 : 0;
    const topPct = contentRect.height > 0 ? (relativeTop / contentRect.height) * 100 : 0;
    const widthPct =
      contentRect.width > 0 ? (viewportRect.width / contentRect.width) * 100 : 0;
    const heightPct =
      contentRect.height > 0 ? (viewportRect.height / contentRect.height) * 100 : 0;

    viewBoxRef.current.style.left = `${leftPct}%`;
    viewBoxRef.current.style.top = `${topPct}%`;
    viewBoxRef.current.style.width = `${widthPct}%`;
    viewBoxRef.current.style.height = `${heightPct}%`;
  }, []);

  const handleTransformed = useCallback(() => {
    if (transformComponentRef.current) {
      currentMapState.current = transformComponentRef.current.state;
    }
    updateViewBoxDirect();
  }, [updateViewBoxDirect]);

  useEffect(() => {
    if (data && minimapImg) {
      const timer = setTimeout(() => {
        updateViewBoxDirect();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [data, minimapImg, updateViewBoxDirect]);

  const currentGroups = data?.groups;
  const groupColumns = useMemo(() => {
    if (!currentGroups) return [];
    const sortedGroups = [...currentGroups].sort((a, b) => a.groupId - b.groupId);
    const columns: (typeof sortedGroups)[] = [];
    for (let i = 0; i < sortedGroups.length; i += 2) {
      columns.push(sortedGroups.slice(i, i + 2));
    }
    return columns;
  }, [currentGroups]);

  if (isLoading || !data) {
    return (
      <div className="flex min-h-[20rem] flex-col items-center justify-center gap-2 text-ink-2">
        <div className="size-6 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
        <p className="text-ui-callout">Đang tải sơ đồ lớp học...</p>
      </div>
    );
  }

  const handleSeatClick = async (
    groupId: number,
    deskId: number,
    positionId: number,
  ) => {
    const targetGroup = data.groups.find((g) => g.groupId === groupId);
    const targetDesk = targetGroup?.desks.find((d) => d.deskId === deskId);
    const targetPos = targetDesk?.positions.find((p) => p.positionId === positionId);
    const studentAtSeat = targetPos?.student;

    if (mode === "attendance" && studentAtSeat?.id) {
      await markAttendance(groupId, studentAtSeat.id, studentAtSeat.status);
    }

    if (mode === "setup") {
      if (!selectedStudentId) {
        if (studentAtSeat) setSelectedStudentId(studentAtSeat.id);
        return;
      }
      if (selectedStudentId === studentAtSeat?.id) {
        setSelectedStudentId(null);
        return;
      }

      let sourceGroup: number | null = null;
      let sourceDesk: number | null = null;
      let sourcePos: number | null = null;

      data.groups.forEach((g) =>
        g.desks.forEach((d) =>
          d.positions.forEach((p) => {
            if (p.student?.id === selectedStudentId) {
              sourceGroup = p.student.groupId;
              sourceDesk = p.student.deskId;
              sourcePos = p.student.positionId;
            }
          }),
        ),
      );

      const isSuccess = await assignSeat(
        selectedStudentId,
        groupId,
        deskId,
        positionId,
        sourceGroup,
        sourceDesk,
        sourcePos,
      );

      if (isSuccess) setSelectedStudentId(null);
    }
  };

  return (
    <div
      className="flex flex-col gap-app-gap select-none"
      onClick={() => setSelectedStudentId(null)}
    >
      <UICard className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div onClick={(e) => e.stopPropagation()}>
          <SegmentedControl
            aria-label="Chế độ sơ đồ lớp"
            size="sm"
            options={[
              { value: "view", label: "Xem" },
              { value: "attendance", label: "Điểm danh" },
              { value: "setup", label: "Xếp chỗ" },
            ]}
            value={mode}
            onChange={(val) => setMode(val as "view" | "attendance" | "setup")}
          />
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <Badge tone="neutral" dot={false}>
            Sĩ số: {data.totalStudents}
          </Badge>
          <Badge tone="success">Có mặt: {data.presentCount}</Badge>
          <Badge tone="warning">Vắng phép: {data.excusedCount}</Badge>
          <Badge tone="danger">Không phép: {data.unexcusedCount}</Badge>
        </div>
      </UICard>

      <div
        className="flex flex-col-reverse items-stretch justify-between gap-app-gap md:flex-row md:items-end"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0 flex-1">
          {mode === "setup" && (
            <UICard className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-ui-headline text-ink">Danh sách xếp chỗ</p>
                  <p className="text-ui-caption text-ink-2">
                    Cần phân tổ trước khi xếp chỗ.{" "}
                    <SmartLink
                      href={`/class/${classId}/emulation`}
                      className="font-medium text-accent-strong hover:underline"
                    >
                      Mở thi đua
                    </SmartLink>
                  </p>
                </div>

                <Button type="button" variant="secondary" size="xs" onClick={() => shuffle()}>
                  <Icons.Swap size={14} />
                  Xếp tự động
                </Button>
              </div>

              <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                {unseatedMembers.map((m) => {
                  let isAssigned = false;
                  data.groups.forEach((g) =>
                    g.desks.forEach((d) =>
                      d.positions.forEach((p) => {
                        if (p.student?.id === m.id) isAssigned = true;
                      }),
                    ),
                  );

                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedStudentId(m.id)}
                      className={cn(
                        "inline-flex h-7 items-center rounded-pill px-2.5 text-ui-caption font-medium transition-colors",
                        selectedStudentId === m.id
                          ? "bg-accent-fill text-accent-ink"
                          : isAssigned
                            ? "bg-surface-3 text-ink-2"
                            : "bg-surface-2 text-ink hover:bg-ink/[0.08]",
                      )}
                    >
                      {m.name} {isAssigned ? "✓" : ""}
                    </button>
                  );
                })}
              </div>
            </UICard>
          )}
        </div>

        <Button
          type="button"
          variant="secondary"
          size="ui"
          onClick={() => setPerspective(isTeacherView ? "student" : "teacher")}
        >
          <Icons.AcademicCap size={16} />
          <span>Góc nhìn: {isTeacherView ? "Giáo viên" : "Học sinh"}</span>
        </Button>
      </div>

      {/* Container sơ đồ lớp học — giữ nguyên cấu trúc firstElementChild cho minimap */}
      <div
        ref={wrapperRef}
        className="relative h-[75dvh] min-h-[500px] w-full overflow-hidden rounded-ui-card border border-hairline-strong bg-surface-2"
        onClick={(e) => e.stopPropagation()}
      >
        <TransformWrapper
          initialScale={0.4}
          minScale={0.1}
          maxScale={3}
          centerOnInit={true}
          centerZoomedOut={true}
          limitToBounds={false}
          panning={{
            allowLeftClickPan: true,
            velocityDisabled: true,
          }}
          wheel={{ disabled: true }}
          pinch={{ step: 2 }}
          ref={transformComponentRef}
          onTransform={handleTransformed}
          onPanning={handleTransformed}
          onZoom={handleTransformed}
          onPinch={handleTransformed}
        >
          {({ zoomIn, zoomOut, resetTransform, setTransform }) => {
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

              const viewportEl = wrapperRef.current.firstElementChild as HTMLElement;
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

            const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
              e.stopPropagation();
              isDraggingMinimap.current = true;
              if (minimapRef.current) {
                minimapRef.current.setPointerCapture(e.pointerId);
              }
              updateMapFromMinimap(e);
            };

            const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
              if (!isDraggingMinimap.current) return;
              updateMapFromMinimap(e);
            };

            const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
              isDraggingMinimap.current = false;
              if (minimapRef.current) {
                minimapRef.current.releasePointerCapture(e.pointerId);
              }
            };

            return (
              <div className="relative size-full">
                <div className="absolute left-4 top-4 z-raised">
                  <ToolbarGroup label="Điều khiển sơ đồ" className="flex-col">
                    <ToolbarButton onClick={() => zoomIn()} aria-label="Phóng to">
                      <Icons.Plus size={18} />
                    </ToolbarButton>
                    <ToolbarButton onClick={() => zoomOut()} aria-label="Thu nhỏ">
                      <Icons.Minus size={18} />
                    </ToolbarButton>
                    <ToolbarButton onClick={() => resetTransform()} aria-label="Căn giữa">
                      <Icons.Viewfinder size={18} />
                    </ToolbarButton>
                    <ToolbarButton
                      onClick={() => setShowMinimap(!showMinimap)}
                      pressed={showMinimap}
                      aria-label="Bật hoặc tắt sơ đồ thu nhỏ"
                    >
                      <Icons.Grid size={18} />
                    </ToolbarButton>
                  </ToolbarGroup>
                </div>

                {showMinimap && minimapImg && (
                  <div
                    ref={minimapRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="absolute bottom-4 right-4 z-raised w-36 cursor-move select-none overflow-hidden rounded-ui-control border border-hairline-strong bg-surface shadow-elev-2"
                    style={{ touchAction: "none" }}
                  >
                    <img
                      src={minimapImg}
                      alt="Sơ đồ lớp thu nhỏ"
                      className="block h-auto w-full bg-canvas-subtle opacity-70"
                    />
                    <div
                      ref={viewBoxRef}
                      className="pointer-events-none absolute outline outline-2 outline-accent-strong bg-accent/10 shadow-[0_0_0_9999px_rgba(0,0,0,0.28)]" // lg-audit-ignore: minimap viewport dim mask
                    />
                  </div>
                )}

                <TransformComponent
                  wrapperStyle={{ width: "100%", height: "100%", cursor: "grab" }}
                  contentStyle={{ width: "max-content", height: "max-content" }}
                >
                  <div ref={contentRef} className="p-10">
                    <div
                      className="flex flex-col items-center rounded-ui-window border border-hairline-strong bg-surface p-14 shadow-elev-1"
                      style={{ touchAction: "pan-y" }}
                    >
                      <div
                        className={cn(
                          "flex gap-16 transition-all duration-slow",
                          isTeacherView ? "flex-col-reverse" : "flex-col",
                        )}
                      >
                        <div
                          className={cn(
                            "flex w-full items-center justify-center gap-16",
                            isTeacherView ? "flex-row-reverse" : "flex-row",
                          )}
                        >
                          <div className="flex min-w-40 shrink-0 items-center justify-center rounded-ui-card border border-hairline-strong bg-surface-2 px-10 py-4">
                            <span className="text-ui-subhead text-ink">Bàn Giáo Viên</span>
                          </div>
                          <div className="flex shrink-0 flex-col items-center gap-2">
                            <span className="text-ui-subhead text-ink-2">Bảng Đen</span>
                            <div className="h-5 w-96 rounded-ui-control bg-ink shadow-elev-1" />
                          </div>
                        </div>

                        <div
                          className={cn(
                            "flex flex-nowrap justify-center gap-12",
                            mode !== "view" && "cursor-crosshair",
                            isTeacherView ? "rotate-180" : "rotate-0",
                          )}
                        >
                          {groupColumns.map((colGroups, colIndex) => (
                            <div key={colIndex} className="relative flex flex-col gap-12">
                              {colGroups.map((groupData) => (
                                <Group
                                  key={groupData.groupId}
                                  groupData={groupData}
                                  isTeacherView={isTeacherView}
                                  onSeatClick={handleSeatClick}
                                  selectedStudentId={selectedStudentId}
                                />
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </TransformComponent>
              </div>
            );
          }}
        </TransformWrapper>
      </div>
    </div>
  );
};
