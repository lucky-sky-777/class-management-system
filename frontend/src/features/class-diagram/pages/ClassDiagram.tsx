import { useState, useMemo } from "react";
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
import { Button } from "@shared/components/ui/Button";
import { LoadingPanel } from "@shared/components/ui/States";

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
    return <LoadingPanel label="Đang tải sơ đồ lớp học…" />;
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
      className="space-y-4 select-none pb-10 overflow-hidden"
      onClick={() => setSelectedStudentId(null)}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[var(--ink-1)]">
            Sơ đồ lớp
          </h1>
          <p className="text-[13px] text-[var(--ink-3)] mt-0.5">
            Xem chỗ ngồi, điểm danh nhanh và sắp xếp bàn học
          </p>
        </div>

        <div onClick={(e) => e.stopPropagation()}>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setPerspective(isTeacherView ? "student" : "teacher")
            }
          >
            {isTeacherView ? (
              <Presentation size={15} aria-hidden="true" />
            ) : (
              <GraduationCap size={15} aria-hidden="true" />
            )}
            <span>
              Góc nhìn: {isTeacherView ? "Giáo viên" : "Học sinh"}
            </span>
          </Button>
        </div>
      </div>

      <ClassDiagramToolbar mode={mode} onModeChange={setMode} data={data} />

      {mode === "setup" ? (
        <div onClick={(e) => e.stopPropagation()}>
          <UnseatedMembersPanel
            classId={classId!}
            data={data}
            unseatedMembers={unseatedMembers}
            selectedStudentId={selectedStudentId}
            onSelectStudent={setSelectedStudentId}
            onShuffle={shuffle}
          />
        </div>
      ) : null}

      <div
        ref={wrapperRef}
        className="w-full h-[70vh] min-h-[460px] relative overflow-hidden bg-[var(--bg-surface-2)]/60 rounded-2xl border border-[var(--rule-md)]"
        onClick={(e) => e.stopPropagation()}
      >
        <TransformWrapper
          initialScale={0.4}
          minScale={0.1}
          maxScale={3}
          centerOnInit
          centerZoomedOut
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
            const minimapHandlers = createMinimapHandlers(setTransform);

            return (
              <div className="w-full h-full relative">
                <div className="absolute top-3 left-3 z-10 flex flex-col gap-1 bg-[var(--bg-surface)]/95 p-1 rounded-2xl shadow-[var(--shadow-sm)] border border-[var(--rule-md)]">
                  <button
                    type="button"
                    onClick={() => zoomIn()}
                    aria-label="Phóng to sơ đồ"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
                  >
                    <ZoomIn size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => zoomOut()}
                    aria-label="Thu nhỏ sơ đồ"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
                  >
                    <ZoomOut size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => resetTransform()}
                    aria-label="Căn giữa sơ đồ"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
                  >
                    <Maximize size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMinimap(!showMinimap)}
                    aria-label="Bật hoặc tắt sơ đồ thu nhỏ"
                    aria-pressed={showMinimap}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      showMinimap
                        ? "text-[var(--primary-text)] bg-[var(--primary-fill)]"
                        : "text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"
                    }`}
                  >
                    <MapIcon size={16} aria-hidden="true" />
                  </button>
                </div>

                {showMinimap && minimapImg ? (
                  <ClassDiagramMinimap
                    minimapRef={minimapRef}
                    viewBoxRef={viewBoxRef}
                    minimapImg={minimapImg}
                    {...minimapHandlers}
                  />
                ) : null}

                <TransformComponent
                  wrapperStyle={{ width: "100%", height: "100%", cursor: "grab" }}
                  contentStyle={{ width: "max-content", height: "max-content" }}
                >
                  <div ref={contentRef} className="p-10">
                    <div
                      className="p-14 flex flex-col items-center bg-[var(--bg-surface)] border border-[var(--rule-md)] rounded-3xl shadow-[var(--shadow-xs)]"
                      style={{ touchAction: "pan-y" }}
                    >
                      <div
                        className={`flex ${isTeacherView ? "flex-col-reverse" : "flex-col"} gap-16`}
                      >
                        <div
                          className={`flex w-full items-center justify-center gap-16 ${isTeacherView ? "flex-row-reverse" : "flex-row"}`}
                        >
                          <div className="bg-[var(--bg-surface-2)] px-10 py-3.5 rounded-xl border border-[var(--rule-md)] flex items-center justify-center shrink-0 min-w-[160px]">
                            <span className="text-xs font-semibold text-[var(--ink-1)] uppercase tracking-wider">
                              Bàn giáo viên
                            </span>
                          </div>
                          <div className="flex flex-col items-center gap-2 shrink-0">
                            <span className="text-xs font-semibold text-[var(--ink-3)] uppercase tracking-[0.2em]">
                              Bảng đen
                            </span>
                            <div className="w-96 h-5 bg-[#1D1D1F] rounded-md border-b-2 border-[#6E6E73]" />
                          </div>
                        </div>

                        <div
                          className={`flex flex-nowrap justify-center gap-12 ${mode !== "view" ? "cursor-crosshair" : ""} ${isTeacherView ? "rotate-180" : "rotate-0"}`}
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
