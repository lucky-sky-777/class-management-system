import React, { useState } from "react";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/Button";
import type { Activity, CreateActivityDTO } from "@features/activity/types";

interface ActivityFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (dto: CreateActivityDTO) => Promise<boolean>;
  editingActivity?: Activity | null;
  isSubmitting?: boolean;
}

const EMPTY_FORM: CreateActivityDTO = {
  name: "",
  description: "",
  startAt: "",
  endAt: "",
  registrationEndAt: "",
  location: "",
  point: undefined,
  isMandatory: false,
};

const toInputValue = (iso: string | null | undefined) => {
  if (!iso) return "";
  return iso.slice(0, 16);
};

export const ActivityFormModal: React.FC<ActivityFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingActivity,
  isSubmitting = false,
}) => {
  const [form, setForm] = useState<CreateActivityDTO>(EMPTY_FORM);
  const [prevSyncKey, setPrevSyncKey] = useState<string>("");

  const syncKey = `${isOpen}-${editingActivity?.id ?? "new"}`;
  if (syncKey !== prevSyncKey) {
    setPrevSyncKey(syncKey);
    if (isOpen) {
      setForm(
        editingActivity
          ? {
              name: editingActivity.name,
              description: editingActivity.description ?? "",
              startAt: toInputValue(editingActivity.startAt),
              endAt: toInputValue(editingActivity.endAt),
              registrationEndAt: toInputValue(editingActivity.registrationEndAt),
              location: editingActivity.location ?? "",
              point: editingActivity.point ?? undefined,
              isMandatory: editingActivity.isMandatory,
            }
          : EMPTY_FORM,
      );
    }
  }

  const set = <K extends keyof CreateActivityDTO>(
    key: K,
    value: CreateActivityDTO[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const dto: CreateActivityDTO = {
      ...form,
      startAt: form.startAt ? new Date(form.startAt).toISOString() : undefined,
      endAt: form.endAt ? new Date(form.endAt).toISOString() : undefined,
      registrationEndAt: form.registrationEndAt
        ? new Date(form.registrationEndAt).toISOString()
        : undefined,
    };
    const success = await onSubmit(dto);
    if (success) onClose();
  };

  const isEditing = !!editingActivity;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={isEditing ? "Chỉnh sửa hoạt động" : "Tạo hoạt động mới"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="act-name" className="input-label">
            Tên hoạt động *
          </label>
          <div className="input-field">
            <input
              id="act-name"
              type="text"
              required
              placeholder="Ví dụ: Chiến dịch Mùa Hè Xanh 2026…"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="act-desc" className="input-label">
            Mô tả
          </label>
          <div className="input-field">
            <textarea
              id="act-desc"
              rows={3}
              placeholder="Thông tin chi tiết về hoạt động…"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="act-start" className="input-label">
              Bắt đầu
            </label>
            <div className="input-field">
              <input
                id="act-start"
                type="datetime-local"
                value={form.startAt}
                onChange={(e) => set("startAt", e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="act-end" className="input-label">
              Kết thúc
            </label>
            <div className="input-field">
              <input
                id="act-end"
                type="datetime-local"
                value={form.endAt}
                onChange={(e) => set("endAt", e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="act-reg-end" className="input-label">
              Hạn đăng ký
            </label>
            <div className="input-field">
              <input
                id="act-reg-end"
                type="datetime-local"
                value={form.registrationEndAt || ""}
                onChange={(e) => set("registrationEndAt", e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="act-location" className="input-label">
              Địa điểm
            </label>
            <div className="input-field">
              <input
                id="act-location"
                type="text"
                placeholder="Hội trường A, Phòng B1-02…"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="act-point" className="input-label">
              Điểm rèn luyện
            </label>
            <div className="input-field">
              <input
                id="act-point"
                type="number"
                min={0}
                max={100}
                placeholder="10"
                className="font-mono"
                value={form.point ?? ""}
                onChange={(e) =>
                  set(
                    "point",
                    e.target.value === "" ? undefined : Number(e.target.value),
                  )
                }
              />
            </div>
          </div>
        </div>

        <label className="flex items-center gap-3 cursor-pointer select-none p-3.5 rounded-[var(--r-lg)] border border-[var(--rule)] hover:bg-[var(--bg-surface-2)] transition-colors">
          <input
            type="checkbox"
            checked={form.isMandatory}
            onChange={(e) => set("isMandatory", e.target.checked)}
            className="w-4 h-4 accent-[var(--primary)] rounded shrink-0"
          />
          <div>
            <p className="text-sm font-semibold text-[var(--ink-1)]">
              Hoạt động bắt buộc
            </p>
            <p className="text-xs text-[var(--ink-3)]">
              Tất cả thành viên bắt buộc phải tham gia
            </p>
          </div>
        </label>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isSubmitting
              ? "Đang lưu…"
              : isEditing
                ? "Lưu thay đổi"
                : "Tạo hoạt động"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
