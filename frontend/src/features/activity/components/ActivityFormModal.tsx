import React, { useState } from "react";
import { Button, FormField, Input, Modal, Textarea } from "@shared/components/ui";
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

// Format ISO string to local YYYY-MM-DDTHH:mm so editing preserves user's timezone
const toLocalInputValue = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function getInitialForm(editingActivity?: Activity | null): CreateActivityDTO {
  if (!editingActivity) return EMPTY_FORM;
  return {
    name: editingActivity.name,
    description: editingActivity.description ?? "",
    startAt: toLocalInputValue(editingActivity.startAt),
    endAt: toLocalInputValue(editingActivity.endAt),
    registrationEndAt: toLocalInputValue(editingActivity.registrationEndAt),
    location: editingActivity.location ?? "",
    point: editingActivity.point ?? undefined,
    isMandatory: editingActivity.isMandatory,
  };
}

interface ActivityFormBodyProps {
  onClose: () => void;
  onSubmit: (dto: CreateActivityDTO) => Promise<boolean>;
  editingActivity?: Activity | null;
}

const ActivityFormBody: React.FC<ActivityFormBodyProps> = ({
  onClose,
  onSubmit,
  editingActivity,
}) => {
  const [form, setForm] = useState<CreateActivityDTO>(() =>
    getInitialForm(editingActivity),
  );
  const [formError, setFormError] = useState("");

  const set = <K extends keyof CreateActivityDTO>(
    key: K,
    value: CreateActivityDTO[K],
  ) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!form.name.trim()) {
      setFormError("Vui lòng nhập tên hoạt động.");
      return;
    }

    if (form.startAt && form.endAt) {
      const start = new Date(form.startAt).getTime();
      const end = new Date(form.endAt).getTime();
      if (end < start) {
        setFormError("Thời gian kết thúc phải sau thời gian bắt đầu.");
        return;
      }
    }

    const dto: CreateActivityDTO = {
      ...form,
      name: form.name.trim(),
      description: form.description?.trim(),
      location: form.location?.trim(),
      startAt: form.startAt ? new Date(form.startAt).toISOString() : undefined,
      endAt: form.endAt ? new Date(form.endAt).toISOString() : undefined,
      registrationEndAt: form.registrationEndAt
        ? new Date(form.registrationEndAt).toISOString()
        : undefined,
    };

    const success = await onSubmit(dto);
    if (success) {
      onClose();
    } else {
      setFormError("Không thể lưu hoạt động. Vui lòng thử lại.");
    }
  };

  return (
    <form id="activity-form" onSubmit={handleSubmit} className="space-y-4">
      {formError && (
        <div role="alert" className="alert alert-danger text-xs font-medium">
          {formError}
        </div>
      )}

      <FormField label="Tên hoạt động" required>
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="text"
            data-autofocus
            required
            placeholder="Ví dụ: Chiến dịch Mùa Hè Xanh 2026…"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
          />
        )}
      </FormField>

      <FormField label="Mô tả">
        {(fieldProps) => (
          <Textarea
            {...fieldProps}
            rows={3}
            placeholder="Thông tin chi tiết về hoạt động…"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        )}
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Thời gian bắt đầu">
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="datetime-local"
              value={form.startAt}
              onChange={(e) => set("startAt", e.target.value)}
            />
          )}
        </FormField>

        <FormField label="Thời gian kết thúc">
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="datetime-local"
              value={form.endAt}
              onChange={(e) => set("endAt", e.target.value)}
            />
          )}
        </FormField>
      </div>

      <FormField label="Hạn chót đăng ký">
        {(fieldProps) => (
          <Input
            {...fieldProps}
            type="datetime-local"
            value={form.registrationEndAt || ""}
            onChange={(e) => set("registrationEndAt", e.target.value)}
          />
        )}
      </FormField>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <FormField label="Địa điểm">
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="text"
              placeholder="Hội trường A, Phòng B1-02…"
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
            />
          )}
        </FormField>

        <FormField label="Điểm rèn luyện">
          {(fieldProps) => (
            <Input
              {...fieldProps}
              type="number"
              inputMode="numeric"
              min={0}
              max={100}
              placeholder="10"
              value={form.point ?? ""}
              onChange={(e) =>
                set(
                  "point",
                  e.target.value === "" ? undefined : Number(e.target.value),
                )
              }
              className="tabular-nums"
            />
          )}
        </FormField>
      </div>

      <label className="flex items-center gap-3 cursor-pointer select-none py-3 px-3.5 rounded-[var(--r-lg)] border border-[var(--rule)] bg-[var(--bg-surface-2)]/60 hover:bg-[var(--bg-surface-2)] transition-[background-color] duration-140">
        <input
          type="checkbox"
          checked={form.isMandatory}
          onChange={(e) => set("isMandatory", e.target.checked)}
          className="w-4 h-4 accent-[var(--primary-solid)] rounded shrink-0"
        />
        <div>
          <span className="block text-sm font-semibold text-[var(--ink-1)]">
            Hoạt động bắt buộc
          </span>
          <span className="block text-xs text-[var(--ink-3)]">
            Tất cả thành viên bắt buộc phải tham gia
          </span>
        </div>
      </label>
    </form>
  );
};

export const ActivityFormModal: React.FC<ActivityFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingActivity,
  isSubmitting = false,
}) => {
  const isEditing = Boolean(editingActivity);

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      closeOnBackdrop={!isSubmitting}
      size="md"
      mobileSheet
      title={isEditing ? "Chỉnh sửa hoạt động" : "Tạo hoạt động mới"}
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="activity-form"
            variant="primary"
            isLoading={isSubmitting}
            loadingText="Đang lưu…"
          >
            {isEditing ? "Lưu thay đổi" : "Tạo hoạt động"}
          </Button>
        </div>
      }
    >
      {isOpen && (
        <ActivityFormBody
          key={editingActivity?.id ?? "new"}
          onClose={onClose}
          onSubmit={onSubmit}
          editingActivity={editingActivity}
        />
      )}
    </Modal>
  );
};
