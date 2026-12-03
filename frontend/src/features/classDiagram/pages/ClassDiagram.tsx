import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import * as htmlToImage from "html-to-image";
import {
  GraduationCap,
  Presentation,
  Shuffle,
  ZoomIn,
  ZoomOut,
  Maximize,
  Map as MapIcon,
} from "lucide-react";
import { useClassDiagram } from "@features/classDiagram/hooks/useClassDiagram";
import { Group } from "@features/classDiagram/pages/Group";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { PageLoader } from "@shared/components/ui/PageLoader";
import { Button } from "@shared/components/Button";

export const ClassDiagram = () => {
  const { classId } = useParams();
  const [mode, setMode] = useState<"view" | "attendance" | "setup">("view");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null,
  );
  const [perspective, setPerspective] = useState<"student" | "teacher">(
    "student",
  );
  const isTeacherView = perspective === "teacher";

  const {
    data,
    unseatedMembers,
    isLoading,
    shuffle,
    assignSeat,
    markAttendance,
  } = useClassDiagram(classId!, mode);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [minimapImg, setMinimapImg] = useState<string | null>(null);
  const [showMinimap, setShowMinimap] = useState(true);

  const viewBoxRef = useRef<HTMLDivElement>(null);
  const minimapRef = useRef<HTMLDivElement>(null);
  const isDraggingMinimap = useRef(false);
  const currentMapState = useRef({ scale: 0.4, x: 0, y: 0 });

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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const transformComponentRef = useRef<any>(null);

  const updateViewBoxDirect = useCallback(() => {
    if (!contentRef.current || !wrapperRef.current || !viewBoxRef.current)
      return;

    const viewportEl = wrapperRef.current.firstElementChild as HTMLElement;
    if (!viewportEl) return;

    const viewportRect = viewportEl.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();

    const relativeLeft = viewportRect.left - contentRect.left;
    const relativeTop = viewportRect.top - contentRect.top;

    const leftPct =
      contentRect.width > 0 ? (relativeLeft / contentRect.width) * 100 : 0;
    const topPct =
      contentRect.height > 0 ? (relativeTop / contentRect.height) * 100 : 0;

    const widthPct =
      contentRect.width > 0
        ? (viewportRect.width / contentRect.width) * 100
        : 0;
    const heightPct =
      contentRect.height > 0
        ? (viewportRect.height / contentRect.height) * 100
        : 0;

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
    const sortedGroups = [...currentGroups].sort(
      (a, b) => a.groupId - b.groupId,
    );
    const columns: (typeof sortedGroups)[] = [];
    for (let i = 0; i < sortedGroups.length; i += 2) {
      columns.push(sortedGroups.slice(i, i + 2));
    }
    return columns;
  }, [currentGroups]);

  if (isLoading || !data) {
    return <PageLoader label="Đang tải sơ đồ lớp học…" />;
  }

  const handleSeatClick = async (
    groupId: number,
    deskId: number,
    positionId: number,
  ) => {
    const targetGroup = data.groups.find((g) => g.groupId === groupId);
    const targetDesk = targetGroup?.desks.find((d) => d.deskId === deskId);
    const targetPos = targetDesk?.positions.find(
      (p) => p.positionId === positionId,
    );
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
      className="space-y-4 select-none max-w-7xl mx-auto"
      onClick={() => setSelectedStudentId(null)}
    >
      {/* Toolbar */}
      <div
        className="card p-3 sm:p-4 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          role="group"
          aria-label="Chế độ tương tác sơ đồ"
          className="flex bg-[var(--bg-surface-2)] p-1 rounded-[var(--r-lg)] border border-[var(--rule)]"
        >
          {(["view", "attendance", "setup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-[var(--r-md)] text-xs font-semibold transition-colors ${
                mode === m
                  ? "bg-[var(--bg-surface)] text-[var(--primary-text)] shadow-[var(--shadow-xs)]"
                  : "text-[var(--ink-2)] hover:text-[var(--ink-1)]"
              }`}
            >
              {m === "view" ? "Xem" : m === "attendance" ? "Điểm danh" : "Xếp chỗ"}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar justify-start md:justify-end">
          <Badge theme="neutral" label="Sĩ số" val={data.totalStudents} />
          <Badge theme="success" label="Có mặt" val={data.presentCount} />
          <Badge theme="warning" label="Vắng phép" val={data.excusedCount} />
          <Badge theme="danger" label="Không phép" val={data.unexcusedCount} />
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col-reverse md:flex-row justify-between items-stretch md:items-end gap-4">
        <div className="w-full md:w-2/3" onClick={(e) => e.stopPropagation()}>
          {mode === "setup" && (
            <div className="bg-[var(--primary-fill)] p-3.5 rounded-[var(--r-xl)] border border-[var(--primary-border)] animate-fade-in flex flex-col gap-3">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <div className="text-xs leading-snug">
                  <span className="font-semibold text-[var(--primary-text)] uppercase tracking-wider">
                    Danh sách xếp chỗ
                  </span>
                  <span className="text-[var(--ink-2)] ml-2">
                    (Cần phân tổ trước khi xếp chỗ.{" "}
                    <Link
                      to={`/class/${classId}/emulation`}
                      className="font-semibold text-[var(--primary-text)] underline"
                    >
                      Thiết lập tổ
                    </Link>
                    )
                  </span>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => shuffle()}
                  leftIcon={<Shuffle size={14} />}
                >
                  Xếp tự động
                </Button>
              </div>

              <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pr-1">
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
                      className={`px-3 py-1.5 rounded-[var(--r-md)] text-xs font-medium border transition-colors ${
                        selectedStudentId === m.id
                          ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                          : isAssigned
                            ? "bg-[var(--bg-surface-3)] text-[var(--ink-3)] border-[var(--rule)]"
                            : "bg-[var(--bg-surface)] text-[var(--ink-1)] border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)]"
                      }`}
                    >
                      {m.name} {isAssigned && "✓"}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div
          className="flex justify-end w-full md:w-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setPerspective(isTeacherView ? "student" : "teacher")
            }
            leftIcon={
              isTeacherView ? (
                <Presentation size={15} />
              ) : (
                <GraduationCap size={15} />
              )
            }
            className="w-full sm:w-auto"
          >
            Góc nhìn: {isTeacherView ? "Giáo viên" : "Học sinh"}
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <div
        ref={wrapperRef}
        className="w-full h-[70dvh] min-h-[460px] relative overflow-hidden bg-[var(--bg-surface-2)] rounded-[var(--r-xl)] border border-[var(--rule-md)] shadow-[var(--shadow-sm)]"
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
            const updateMapFromMinimap = (
              e: React.PointerEvent<HTMLDivElement>,
            ) => {
              const minimapEl = minimapRef.current;
              if (!contentRef.current || !wrapperRef.current || !minimapEl)
                return;

              const imgEl = minimapEl.querySelector("img");
              if (!imgEl) return;
              const rect = imgEl.getBoundingClientRect();

              let xPct = (e.clientX - rect.left) / rect.width;
              let yPct = (e.clientY - rect.top) / rect.height;

              xPct = Math.max(0, Math.min(1, xPct));
              yPct = Math.max(0, Math.min(1, yPct));

              const viewportEl = wrapperRef.current
                .firstElementChild as HTMLElement;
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

            const handlePointerDown = (
              e: React.PointerEvent<HTMLDivElement>,
            ) => {
              e.stopPropagation();
              isDraggingMinimap.current = true;
              if (minimapRef.current) {
                minimapRef.current.setPointerCapture(e.pointerId);
              }
              updateMapFromMinimap(e);
            };

            const handlePointerMove = (
              e: React.PointerEvent<HTMLDivElement>,
            ) => {
              if (!isDraggingMinimap.current) return;
              updateMapFromMinimap(e);
            };

            const handlePointerUp = (
              e: React.PointerEvent<HTMLDivElement>,
            ) => {
              isDraggingMinimap.current = false;
              if (minimapRef.current) {
                minimapRef.current.releasePointerCapture(e.pointerId);
              }
            };

            return (
              <div className="w-full h-full relative">
                {/* Zoom Toolbar */}
                <div className="absolute top-3 left-3 z-10 flex flex-col gap-1 bg-[var(--bg-surface)]/95 backdrop-blur-sm p-1 rounded-[var(--r-lg)] shadow-[var(--shadow-md)] border border-[var(--rule-md)]">
                  <button
                    type="button"
                    onClick={() => zoomIn()}
                    aria-label="Phóng to sơ đồ"
                    className="p-2 text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-[var(--r-md)] transition-colors"
                    title="Phóng to"
                  >
                    <ZoomIn size={17} />
                  </button>
                  <div className="w-full h-px bg-[var(--rule)]" />
                  <button
                    type="button"
                    onClick={() => zoomOut()}
                    aria-label="Thu nhỏ sơ đồ"
                    className="p-2 text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-[var(--r-md)] transition-colors"
                    title="Thu nhỏ"
                  >
                    <ZoomOut size={17} />
                  </button>
                  <div className="w-full h-px bg-[var(--rule)]" />
                  <button
                    type="button"
                    onClick={() => resetTransform()}
                    aria-label="Căn giữa sơ đồ"
                    className="p-2 text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] rounded-[var(--r-md)] transition-colors"
                    title="Căn giữa"
                  >
                    <Maximize size={17} />
                  </button>
                  <div className="w-full h-px bg-[var(--rule)]" />
                  <button
                    type="button"
                    onClick={() => setShowMinimap(!showMinimap)}
                    aria-label="Bật hoặc tắt sơ đồ thu nhỏ"
                    aria-pressed={showMinimap}
                    className={`p-2 rounded-[var(--r-md)] transition-colors ${
                      showMinimap
                        ? "text-[var(--primary-text)] bg-[var(--primary-fill)]"
                        : "text-[var(--ink-2)] hover:bg-[var(--bg-surface-2)]"
                    }`}
                    title="Bật/Tắt sơ đồ thu nhỏ"
                  >
                    <MapIcon size={17} />
                  </button>
                </div>

                {/* Minimap */}
                {showMinimap && minimapImg && (
                  <div
                    ref={minimapRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="absolute bottom-4 right-4 z-10 w-36 bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[var(--r-lg)] shadow-[var(--shadow-lg)] overflow-hidden animate-fade-in cursor-move select-none"
                    style={{ touchAction: "none" }}
                  >
                    <img
                      src={minimapImg}
                      alt="Sơ đồ lớp thu nhỏ"
                      className="block w-full h-auto opacity-65 bg-[var(--bg-paper)]"
                    />
                    <div
                      ref={viewBoxRef}
                      className="absolute outline outline-[1.5px] outline-[var(--primary)] bg-[var(--primary)]/10 shadow-[0_0_0_9999px_rgba(0,0,0,0.3)]"
                    />
                  </div>
                )}

                <TransformComponent
                  wrapperStyle={{
                    width: "100%",
                    height: "100%",
                    cursor: "grab",
                  }}
                  contentStyle={{
                    width: "max-content",
                    height: "max-content",
                  }}
                >
                  <div ref={contentRef} className="p-10">
                    <div
                      className="p-12 flex flex-col items-center bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-[var(--r-2xl)] shadow-[var(--shadow-sm)]"
                      style={{ touchAction: "pan-y" }}
                    >
                      <div
                        className={`flex ${
                          isTeacherView ? "flex-col-reverse" : "flex-col"
                        } gap-14 transition-transform duration-300`}
                      >
                        <div
                          className={`flex w-full items-center justify-center gap-14 ${
                            isTeacherView ? "flex-row-reverse" : "flex-row"
                          }`}
                        >
                          <div className="bg-[var(--bg-surface-2)] px-10 py-4 rounded-[var(--r-lg)] border border-[var(--primary-border)] flex items-center justify-center shrink-0 min-w-[160px]">
                            <span className="text-xs font-bold text-[var(--primary-text)] uppercase tracking-wider">
                              Bàn Giáo Viên
                            </span>
                          </div>
                          <div className="flex flex-col items-center gap-2 shrink-0">
                            <span className="text-xs font-bold text-[var(--ink-3)] uppercase tracking-[0.3em]">
                              Bảng Đen
                            </span>
                            <div className="w-96 h-4 bg-slate-800 rounded-[var(--r-sm)] shadow-[var(--shadow-sm)] border-b-2 border-slate-600" />
                          </div>
                        </div>

                        <div
                          className={`flex flex-nowrap justify-center gap-12 ${
                            mode !== "view" ? "cursor-crosshair" : ""
                          } ${isTeacherView ? "rotate-180" : "rotate-0"}`}
                        >
                          {groupColumns.map((colGroups, colIndex) => (
                            <div
                              key={colIndex}
                              className="flex flex-col gap-12 relative"
                            >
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

const Badge = ({
  theme,
  label,
  val,
}: {
  theme: "neutral" | "success" | "warning" | "danger";
  label: string;
  val: number;
}) => {
  const themeClasses = {
    neutral:
      "bg-[var(--bg-surface-2)] text-[var(--ink-2)] border-[var(--rule)]",
    success:
      "bg-[var(--green-fill)] text-[var(--green-text)] border-[var(--green-border)]",
    warning:
      "bg-[var(--amber-fill)] text-[var(--amber-text)] border-[var(--amber-border)]",
    danger:
      "bg-[var(--red-fill)] text-[var(--red-text)] border-[var(--red-border)]",
  };

  return (
    <div
      className={`px-2.5 py-1 rounded-[var(--r-md)] text-xs font-medium border flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums ${themeClasses[theme]}`}
    >
      <span className="opacity-80">{label}:</span>
      <span className="font-bold">{val}</span>
    </div>
  );
};
