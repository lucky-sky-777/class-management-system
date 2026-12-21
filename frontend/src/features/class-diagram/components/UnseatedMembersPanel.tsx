import { useMemo, useState } from "react";
import { Icons, SmartLink } from "@/components/lg";
import { cn } from "@/lib/cn";
import { Button, ConfirmModal } from "@shared/components/ui";
import type { ClassDiagramData } from "@features/class-diagram/types";

interface UnseatedMembersPanelProps {
  classId: string;
  data: ClassDiagramData;
  unseatedMembers: { id: string; name: string }[];
  selectedStudentId: string | null;
  onSelectStudent: (id: string) => void;
  onShuffle: () => void | Promise<void>;
}

export const UnseatedMembersPanel = ({
  classId,
  data,
  unseatedMembers,
  selectedStudentId,
  onSelectStudent,
  onShuffle,
}: UnseatedMembersPanelProps) => {
  const [confirmShuffleOpen, setConfirmShuffleOpen] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);

  const assignedIds = useMemo(() => {
    const ids = new Set<string>();
    for (const g of data.groups) {
      for (const d of g.desks) {
        for (const p of d.positions) {
          if (p.student?.id) ids.add(p.student.id);
        }
      }
    }
    return ids;
  }, [data.groups]);

  const handleConfirmShuffle = async () => {
    setIsShuffling(true);
    try {
      await Promise.resolve(onShuffle());
      setConfirmShuffleOpen(false);
    } finally {
      setIsShuffling(false);
    }
  };

  return (
    <div className="space-y-3 rounded-ui-card border border-hairline bg-surface p-4">
      <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h2 className="text-ui-headline text-ink">Danh sách xếp chỗ</h2>
          <p className="mt-0.5 text-ui-caption text-ink-2">
            Cần phân tổ trước khi xếp chỗ.{" "}
            <SmartLink
              href={`/class/${classId}/emulation`}
              className="font-medium text-accent-strong hover:underline"
            >
              Phân tổ tại đây
            </SmartLink>
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setConfirmShuffleOpen(true)}
          leftIcon={<Icons.ArrowsUpDown size={14} />}
          className="self-start sm:self-auto"
        >
          Xếp tự động
        </Button>
      </div>

      {unseatedMembers.length === 0 ? (
        <p className="py-1 text-ui-caption text-ink-2">
          Tất cả thành viên đã được xếp chỗ.
        </p>
      ) : (
        <div className="custom-scrollbar flex max-h-28 flex-wrap gap-2 overflow-y-auto pr-1">
          {unseatedMembers.map((m) => {
            const isAssigned = assignedIds.has(m.id);
            const isSelected = selectedStudentId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectStudent(m.id)}
                className={cn(
                  "lg-press h-control-xs rounded-pill px-3 text-ui-caption font-medium transition-colors duration-fast",
                  isSelected
                    ? "bg-accent-fill text-accent-ink"
                    : isAssigned
                      ? "bg-surface-2 text-ink-3"
                      : "border border-hairline-strong bg-surface text-ink hover:bg-ink/5",
                )}
              >
                {m.name} {isAssigned ? "✓" : ""}
              </button>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={confirmShuffleOpen}
        onClose={() => !isShuffling && setConfirmShuffleOpen(false)}
        onConfirm={handleConfirmShuffle}
        isLoading={isShuffling}
        variant="warning"
        title="Xếp chỗ tự động?"
        description="Vị trí ngồi hiện tại của cả lớp sẽ được sắp xếp lại ngẫu nhiên theo tổ."
        confirmText="Xếp tự động"
      />
    </div>
  );
};
