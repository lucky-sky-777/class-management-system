import { useState, useMemo, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Icons, ToolbarButton, ToolbarGroup, UISectionHeader } from "@/components/lg";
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
      className="select-none space-y-app-gap"
      onClick={() => setSelectedStudentId(null)}
    >
      <UISectionHeader
        title="Sơ đồ lớp học"
        description="Chạm và kéo để di chuyển, dùng điều khiển để phóng to hoặc thu nhỏ."
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setPerspective(isTeacherView ? "student" : "teacher");
            }}
            leftIcon={
              isTeacherView ? (
                <Icons.Presentation size={16} />
              ) : (
                <Icons.AcademicCap size={16} />
              )
            }
          >
            Góc nhìn: {isTeacherView ? "Giáo viên" : "Học sinh"}
          </Button>
        }
      />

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
        className="relative h-[68svh] min-h-96 w-full overflow-hidden rounded-ui-panel bg-surface-2 shadow-hairline" // lg-audit-ignore: interactive diagram canvas viewport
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
              <div className="relative size-full">
                <div
                  className="absolute top-3 left-3 z-raised"
                  onClick={(e) => e.stopPropagation()}
                >
                  <ToolbarGroup label="Điều khiển sơ đồ">
                    <ToolbarButton
                      onClick={() => zoomIn()}
                      aria-label="Phóng to sơ đồ"
                      title="Phóng to"
                    >
                      <Icons.ZoomIn size={18} />
                    </ToolbarButton>
                    <ToolbarButton
                      onClick={() => zoomOut()}
                      aria-label="Thu nhỏ sơ đồ"
                      title="Thu nhỏ"
                    >
                      <Icons.ZoomOut size={18} />
                    </ToolbarButton>
                    <ToolbarButton
                      onClick={() => resetTransform()}
                      aria-label="Căn giữa sơ đồ"
                      title="Căn giữa"
                    >
                      <Icons.ArrowsPointingOut size={18} />
                    </ToolbarButton>
                    <ToolbarButton
                      onClick={() => setShowMinimap((prev) => !prev)}
                      pressed={showMinimap}
                      aria-label="Bật hoặc tắt sơ đồ thu nhỏ"
                      title="Bật/Tắt sơ đồ thu nhỏ"
                    >
                      <Icons.Map size={18} />
                    </ToolbarButton>
                  </ToolbarGroup>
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
                    <div className="flex flex-col items-center rounded-ui-window bg-surface p-12 shadow-elev-1">
                      <div
                        className={`flex gap-14 ${
                          isTeacherView ? "flex-col-reverse" : "flex-col"
                        }`}
                      >
                        <div
                          className={`flex w-full items-center justify-center gap-14 ${
                            isTeacherView ? "flex-row-reverse" : "flex-row"
                          }`}
                        >
                          <div className="flex min-w-40 shrink-0 items-center justify-center rounded-ui-control bg-surface-2 px-10 py-3.5 shadow-hairline">
                            <span className="text-ui-subhead text-ink">
                              Bàn giáo viên
                            </span>
                          </div>
                          <div className="flex shrink-0 flex-col items-center gap-1.5">
                            <span className="text-ui-caption text-ink-2">
                              Bảng viết
                            </span>
                            <div className="h-3 w-80 rounded-ui-control bg-ink" />
                          </div>
                        </div>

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
