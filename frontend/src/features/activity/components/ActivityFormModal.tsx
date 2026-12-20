import React, { useState, useEffect } from "react";
import { Button, Checkbox, UIInput } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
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

  useEffect(() => {
    if (editingActivity) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({
        name: editingActivity.name,
        description: editingActivity.description ?? "",
        startAt: toInputValue(editingActivity.startAt),
        endAt: toInputValue(editingActivity.endAt),
        registrationEndAt: toInputValue(editingActivity.registrationEndAt),
        location: editingActivity.location ?? "",
        point: editingActivity.point ?? undefined,
        isMandatory: editingActivity.isMandatory,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingActivity, isOpen]);

  const set = <K extends keyof CreateActivityDTO>(key: K, value: CreateActivityDTO[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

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
      title={isEditing ? "Chỉnh sửa hoạt động" : "Tạo hoạt động mới"}
      footer={
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" size="ui" onClick={onClose}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="activity-form"
            variant="accent"
            size="ui"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Đang lưu..." : isEditing ? "Lưu thay đổi" : "Tạo hoạt động"}
          </Button>
        </div>
      }
    >
      <form id="activity-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="act-name" className="text-ui-subhead text-ink-2">
            Tên hoạt động
          </label>
          <UIInput
            id="act-name"
            type="text"
            required
            placeholder="Ví dụ: Chiến dịch Mùa Hè Xanh 2026"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="act-desc" className="text-ui-subhead text-ink-2">
            Mô tả
          </label>
          <textarea
            id="act-desc"
            rows={3}
            placeholder="Thông tin chi tiết về hoạt động..."
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            className="w-full resize-none rounded-ui-control border border-transparent bg-ink/[0.05] px-3 py-2 text-ui-body text-ink outline-none placeholder:text-ink-3 focus:border-accent-strong focus:bg-surface focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="act-start" className="text-ui-subhead text-ink-2">
            Bắt đầu
          </label>
          <UIInput
            id="act-start"
            type="datetime-local"
            value={form.startAt}
            onChange={(e) => set("startAt", e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="act-end" className="text-ui-subhead text-ink-2">
            Kết thúc
          </label>
          <UIInput
            id="act-end"
            type="datetime-local"
            value={form.endAt}
            onChange={(e) => set("endAt", e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="act-reg-end" className="text-ui-subhead text-ink-2">
            Hạn chót đăng ký
          </label>
          <UIInput
            id="act-reg-end"
            type="datetime-local"
            value={form.registrationEndAt || ""}
            onChange={(e) => set("registrationEndAt", e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="act-loc" className="text-ui-subhead text-ink-2">
              Địa điểm
            </label>
            <UIInput
              id="act-loc"
              type="text"
              placeholder="Hội trường A, Phòng B1-02..."
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="act-point" className="text-ui-subhead text-ink-2">
              Điểm rèn luyện
            </label>
            <UIInput
              id="act-point"
              type="number"
              min={0}
              max={100}
              placeholder="10"
              value={form.point ?? ""}
              onChange={(e) =>
                set("point", e.target.value === "" ? undefined : Number(e.target.value))
              }
            />
          </div>
        </div>

        <div className="rounded-ui-control bg-surface-2/60 p-3">
          <Checkbox
            checked={Boolean(form.isMandatory)}
            onChange={(v) => set("isMandatory", v)}
            label={
              <div className="flex flex-col">
                <span className="text-ui-headline text-ink">Hoạt động bắt buộc</span>
                <span className="text-ui-caption text-ink-2">
                  Tất cả thành viên bắt buộc phải tham gia
                </span>
              </div>
            }
          />
        </div>
      </form>
    </Modal>
  );
};
