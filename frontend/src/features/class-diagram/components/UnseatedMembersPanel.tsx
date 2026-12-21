import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Icons } from "@shared/components/icons";
import { cn } from "@/lib/cn";
import { Button, Card, ConfirmModal } from "@shared/components/ui";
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
    <Card as="div" padded className="space-y-3">
      <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-ink">Danh sách xếp chỗ</h2>
          <p className="mt-0.5 text-xs text-ink-2">
            Cần phân tổ trước khi xếp chỗ.{" "}
            <Link
              to={`/class/${classId}/emulation`}
              className="font-medium text-accent-strong hover:underline"
            >
              Phân tổ tại đây
            </Link>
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
        <p className="py-1 text-xs text-ink-2">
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
                  "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  isSelected
                    ? "border-accent-strong bg-accent text-accent-ink"
                    : isAssigned
                      ? "border-hairline bg-canvas-subtle text-ink-3"
                      : "border-hairline bg-surface text-ink hover:border-hairline-strong hover:bg-canvas-subtle",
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
    </Card>
  );
};
