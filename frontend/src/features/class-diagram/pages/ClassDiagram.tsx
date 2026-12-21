// src/features/class-diagram/pages/ClassDiagram.tsx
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
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="animate-spin rounded-full h-7 w-7 border-2 border-[var(--rule-md)] border-t-[var(--accent)]" />
        <p className="text-[var(--ink-2)] text-[13px] font-medium">
          Đang tải sơ đồ lớp học...
        </p>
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
      className="space-y-4 select-none max-w-7xl mx-auto p-2 md:p-4 overflow-hidden"
      onClick={() => setSelectedStudentId(null)}
    >
      {/* 1. THANH CÔNG CỤ */}
      <ClassDiagramToolbar mode={mode} onModeChange={setMode} data={data} />

      {/* 2. KHU VỰC ĐIỀU KHIỂN RIÊNG */}
      <div className="flex flex-col-reverse md:flex-row justify-between items-end gap-4 w-full relative z-10">
        <div className="w-full md:w-2/3" onClick={(e) => e.stopPropagation()}>
          {mode === "setup" && (
            <UnseatedMembersPanel
              classId={classId!}
              data={data}
              unseatedMembers={unseatedMembers}
              selectedStudentId={selectedStudentId}
              onSelectStudent={setSelectedStudentId}
              onShuffle={shuffle}
            />
          )}
        </div>

        <div
          className="flex justify-end w-full md:w-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => setPerspective(isTeacherView ? "student" : "teacher")}
            className="btn-ui btn-ui-secondary w-full sm:w-auto"
          >
            {isTeacherView ? (
              <Presentation size={15} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <GraduationCap size={15} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>
              Góc nhìn: {isTeacherView ? "Giáo viên" : "Học sinh"}
            </span>
          </button>
        </div>
      </div>

      {/* 3. CONTAINER SƠ ĐỒ LỚP HỌC */}
      <div
        ref={wrapperRef}
        className="w-full h-[75dvh] min-h-[480px] relative overflow-hidden bg-[var(--bg-surface-2)] rounded-[var(--r-card)] border border-[var(--rule-md)]"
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
            const minimapHandlers = createMinimapHandlers(setTransform);

            return (
              <div className="w-full h-full relative">
                {/* THANH CÔNG CỤ ZOOM */}
                <div className="absolute top-3 left-3 z-raised flex flex-col gap-0.5 lg-glass-thick p-1 rounded-[var(--r-control)] shadow-[var(--shadow-sm)] border border-[var(--rule)]">
                  <button
                    type="button"
                    onClick={() => zoomIn()}
                    aria-label="Phóng to"
                    className="w-8 h-8 rounded-[7px] flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
                    title="Phóng to"
                  >
                    <ZoomIn size={16} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => zoomOut()}
                    aria-label="Thu nhỏ"
                    className="w-8 h-8 rounded-[7px] flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
                    title="Thu nhỏ"
                  >
                    <ZoomOut size={16} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => resetTransform()}
                    aria-label="Căn giữa"
                    className="w-8 h-8 rounded-[7px] flex items-center justify-center text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)] transition-colors"
                    title="Căn giữa"
                  >
                    <Maximize size={16} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMinimap(!showMinimap)}
                    aria-label="Bật/tắt sơ đồ thu nhỏ"
                    aria-pressed={showMinimap}
                    className={`w-8 h-8 rounded-[7px] flex items-center justify-center transition-colors ${showMinimap ? "text-[var(--accent-text)] bg-[var(--accent-subtle)]" : "text-[var(--ink-2)] hover:text-[var(--ink-1)] hover:bg-[var(--bg-surface-2)]"}`}
                    title="Bật/tắt sơ đồ thu nhỏ"
                  >
                    <MapIcon size={16} strokeWidth={1.75} />
                  </button>
                </div>

                {/* MINIMAP */}
                {showMinimap && minimapImg && (
                  <ClassDiagramMinimap
                    minimapRef={minimapRef}
                    viewBoxRef={viewBoxRef}
                    minimapImg={minimapImg}
                    {...minimapHandlers}
                  />
                )}

                {/* CANVAS SƠ ĐỒ CHÍNH */}
                <TransformComponent
                  wrapperStyle={{ width: "100%", height: "100%", cursor: "grab" }}
                  contentStyle={{ width: "max-content", height: "max-content" }}
                >
                  <div ref={contentRef} className="p-10">
                    <div
                      className="p-14 flex flex-col items-center bg-[var(--bg-surface)] border-[3px] border-[var(--rule-md)] rounded-[2rem] shadow-sm"
                      style={{ touchAction: "pan-y" }}
                    >
                      <div
                        className={`flex ${isTeacherView ? "flex-col-reverse" : "flex-col"} gap-16 transition-all duration-500`}
                      >
                        {/* BÀN GIÁO VIÊN VÀ BẢNG ĐEN */}
                        <div
                          className={`flex w-full items-center justify-center gap-16 ${isTeacherView ? "flex-row-reverse" : "flex-row"}`}
                        >
                          <div className="bg-[var(--bg-surface)] px-12 py-4 rounded-xl border-2 border-[var(--warm-border)] flex items-center justify-center relative shrink-0 min-w-[160px]">
                            <span className="text-xs font-black text-[var(--warm-600)] uppercase tracking-[0.15em]">
                              Bàn Giáo Viên
                            </span>
                          </div>
                          <div className="flex flex-col items-center gap-2 shrink-0">
                            <span className="text-xs font-black text-[var(--ink-3)] uppercase tracking-[0.4em]">
                              Bảng Đen
                            </span>
                            <div className="w-96 h-5 bg-[#1a1c23] rounded-md shadow-lg border-b-[4px] border-[#4a3f35]" />
                          </div>
                        </div>

                        {/* LƯỚI CHỖ NGỒI */}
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
