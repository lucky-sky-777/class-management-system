import { useState, useMemo, useCallback } from "react";
import { useParams } from "react-router-dom";
import {
  GraduationCap,
  Presentation,
  ZoomIn,
  ZoomOut,
  Maximize,
  Map as MapIcon,
} from "lucide-react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { useClassDiagram } from "@features/class-diagram/hooks/useClassDiagram";
import { useClassDiagramMinimap } from "@features/class-diagram/hooks/useClassDiagramMinimap";
import { Group } from "@features/class-diagram/components/Group";
import { ClassDiagramToolbar } from "@features/class-diagram/components/ClassDiagramToolbar";
import { UnseatedMembersPanel } from "@features/class-diagram/components/UnseatedMembersPanel";
import { ClassDiagramMinimap } from "@features/class-diagram/components/ClassDiagramMinimap";
import { Button, LoadingState } from "@shared/components/ui";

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

  const {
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
  } = useClassDiagramMinimap({ data, perspective });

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

  const handleModeChange = useCallback((next: "view" | "attendance" | "setup") => {
    setMode(next);
    setSelectedStudentId(null);
  }, []);

  const handleSeatClick = useCallback(
    async (groupId: number, deskId: number, positionId: number) => {
      if (!data) return;
      const targetGroup = data.groups.find((g) => g.groupId === groupId);
      const targetDesk = targetGroup?.desks.find((d) => d.deskId === deskId);
      const targetPos = targetDesk?.positions.find(
        (p) => p.positionId === positionId,
      );
      const studentAtSeat = targetPos?.student;

      if (mode === "attendance" && studentAtSeat?.id) {
        await markAttendance(groupId, studentAtSeat.id, studentAtSeat.status);
        return;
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

        for (const g of data.groups) {
          for (const d of g.desks) {
            for (const p of d.positions) {
              if (p.student?.id === selectedStudentId) {
                sourceGroup = p.student.groupId;
                sourceDesk = p.student.deskId;
                sourcePos = p.student.positionId;
              }
            }
          }
        }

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
    },
    [data, mode, selectedStudentId, markAttendance, assignSeat],
  );

  if (isLoading || !data) {
    return <LoadingState size="lg" label="Đang tải sơ đồ lớp học…" />;
  }

  return (
    <div
      className="space-y-4 select-none max-w-7xl mx-auto pb-12"
      onClick={() => setSelectedStudentId(null)}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink-1)] tracking-tight">
            Sơ đồ lớp học
          </h1>
          <p className="text-sm text-[var(--ink-3)] mt-0.5">
            Chạm và kéo để di chuyển, dùng nút phóng to/thu nhỏ để điều chỉnh góc nhìn.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            setPerspective(isTeacherView ? "student" : "teacher");
          }}
          leftIcon={
            isTeacherView ? (
              <Presentation size={15} aria-hidden="true" />
            ) : (
              <GraduationCap size={16} aria-hidden="true" />
            )
          }
        >
          Góc nhìn: {isTeacherView ? "Giáo viên" : "Học sinh"}
        </Button>
      </div>

      <ClassDiagramToolbar mode={mode} onModeChange={handleModeChange} data={data} />

      {mode === "setup" && (
        <div onClick={(e) => e.stopPropagation()}>
          <UnseatedMembersPanel
            classId={classId!}
            data={data}
            unseatedMembers={unseatedMembers}
            selectedStudentId={selectedStudentId}
            onSelectStudent={(id) =>
              setSelectedStudentId((prev) => (prev === id ? null : id))
            }
            onShuffle={shuffle}
          />
        </div>
      )}

      <div
        ref={wrapperRef}
        className="w-full h-[68vh] min-h-[420px] relative overflow-hidden bg-[var(--bg-surface-2)] rounded-[var(--r-xl)] border border-[var(--rule-md)]"
      >
        <TransformWrapper
          initialScale={0.55}
          minScale={0.15}
          maxScale={2.5}
          centerOnInit={true}
          centerZoomedOut={true}
          limitToBounds={false}
          panning={{ allowLeftClickPan: true, velocityDisabled: true }}
          wheel={{ disabled: true }}
          pinch={{ step: 2 }}
          ref={transformComponentRef}
          onTransform={handleTransformed}
          onPanning={handleTransformed}
          onZoom={handleTransformed}
          onPinch={handleTransformed}
        >
          {({ zoomIn, zoomOut, resetTransform, setTransform }) => {
            const minimapHandlers = createMinimapHandlers(setTransform);

            return (
              <div className="w-full h-full relative">
                {/* Zoom & Minimap Controls */}
                <div
                  className="absolute top-3 left-3 z-10 flex flex-col gap-0.5 bg-[var(--bg-surface)]/95 backdrop-blur-md p-1 rounded-[var(--r-lg)] shadow-[var(--shadow-md)] border border-[var(--rule-md)]"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => zoomIn()}
                    aria-label="Phóng to sơ đồ"
                    title="Phóng to"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
                  >
                    <ZoomIn size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => zoomOut()}
                    aria-label="Thu nhỏ sơ đồ"
                    title="Thu nhỏ"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
                  >
                    <ZoomOut size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => resetTransform()}
                    aria-label="Căn giữa sơ đồ"
                    title="Căn giữa"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-sm)] text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
                  >
                    <Maximize size={17} aria-hidden="true" />
                  </button>
                  <div className="h-px bg-[var(--rule)] my-0.5" aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => setShowMinimap((prev) => !prev)}
                    aria-label="Bật hoặc tắt sơ đồ thu nhỏ"
                    aria-pressed={showMinimap}
                    title="Bật/Tắt sơ đồ thu nhỏ"
                    className={`h-8 w-8 inline-flex items-center justify-center rounded-[var(--r-sm)] transition-[color,background-color] duration-140 ${
                      showMinimap
                        ? "bg-[var(--primary-fill)] text-[var(--primary)]"
                        : "text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
                    }`}
                  >
                    <MapIcon size={17} aria-hidden="true" />
                  </button>
                </div>

                {showMinimap && minimapImg && (
                  <ClassDiagramMinimap
                    minimapRef={minimapRef}
                    viewBoxRef={viewBoxRef}
                    minimapImg={minimapImg}
                    {...minimapHandlers}
                  />
                )}

                <TransformComponent
                  wrapperStyle={{ width: "100%", height: "100%", cursor: "grab" }}
                  contentStyle={{ width: "max-content", height: "max-content" }}
                >
                  <div ref={contentRef} className="p-10">
                    <div className="p-12 flex flex-col items-center bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-3xl shadow-[var(--shadow-sm)]">
                      <div
                        className={`flex ${
                          isTeacherView ? "flex-col-reverse" : "flex-col"
                        } gap-14`}
                      >
                        {/* Teacher desk & chalkboard */}
                        <div
                          className={`flex w-full items-center justify-center gap-14 ${
                            isTeacherView ? "flex-row-reverse" : "flex-row"
                          }`}
                        >
                          <div className="bg-[var(--primary-fill)] px-10 py-3.5 rounded-[var(--r-lg)] border border-[var(--primary-border)] flex items-center justify-center shrink-0 min-w-[160px]">
                            <span className="text-xs font-bold text-[var(--primary-text)] uppercase tracking-widest">
                              Bàn giáo viên
                            </span>
                          </div>
                          <div className="flex flex-col items-center gap-1.5 shrink-0">
                            <span className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-widest">
                              Bảng đen
                            </span>
                            <div className="w-80 h-4 bg-slate-800 rounded-[var(--r-sm)] border-b-[3px] border-amber-900/70" />
                          </div>
                        </div>

                        {/* Seat grid */}
                        <div
                          className={`flex flex-nowrap justify-center gap-10 ${
                            isTeacherView ? "rotate-180" : "rotate-0"
                          }`}
                        >
                          {groupColumns.map((colGroups, colIndex) => (
                            <div key={colIndex} className="flex flex-col gap-10">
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
