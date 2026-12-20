import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Shuffle } from "lucide-react";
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
    <div className="bg-[var(--primary-fill)] p-3.5 sm:p-4 rounded-[var(--r-xl)] border border-[var(--primary-border)] space-y-3">
      <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-2.5">
        <div className="min-w-0">
          <h2 className="text-xs font-bold text-[var(--primary-text)] uppercase tracking-wider">
            Danh sách xếp chỗ
          </h2>
          <p className="text-xs text-[var(--ink-2)] mt-0.5">
            Cần phân tổ trước khi xếp chỗ.{" "}
            <Link
              to={`/class/${classId}/emulation`}
              className="font-semibold text-[var(--primary)] underline hover:opacity-80"
            >
              Phân tổ tại đây
            </Link>
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setConfirmShuffleOpen(true)}
          leftIcon={<Shuffle size={14} aria-hidden="true" />}
          className="self-start xs:self-auto"
        >
          Xếp tự động
        </Button>
      </div>

      {unseatedMembers.length === 0 ? (
        <p className="text-xs text-[var(--ink-3)] py-1">
          Tất cả thành viên đã được xếp chỗ.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto pr-1 custom-scrollbar">
          {unseatedMembers.map((m) => {
            const isAssigned = assignedIds.has(m.id);
            const isSelected = selectedStudentId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectStudent(m.id)}
                className={[
                  "px-3 py-1.5 rounded-[var(--r-md)] text-xs font-semibold border",
                  "transition-[background-color,border-color,color,transform] duration-140 active:scale-[0.96]",
                  isSelected
                    ? "bg-[var(--primary-solid)] text-white border-[var(--primary-solid)]"
                    : isAssigned
                      ? "bg-[var(--bg-surface-2)] text-[var(--ink-3)] border-[var(--rule)]"
                      : "bg-[var(--bg-surface)] text-[var(--ink-1)] border-[var(--rule-md)] hover:border-[var(--primary)]",
                ].join(" ")}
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
