import React, { useState, useEffect } from "react";
import { Shield, Users, Check, Loader2 } from "lucide-react";
import { useParams } from "react-router-dom";
import type {
  Member,
  MemberRole,
  ClassRoleOrPermission,
} from "@features/member/types";
import { PermissionCode } from "@shared/domain/enums";
import { memberAPI } from "@features/member/api";
import { Modal } from "@shared/components/ui/Modal";
import { Badge } from "@shared/components/ui/Badge";

interface MemberPermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: Member | null;
  onSave: (role: MemberRole, permissions: PermissionCode[]) => Promise<void>;
  isSubmitting: boolean;
}

const PERMISSION_DESCRIPTIONS: Record<string, string> = {
  [PermissionCode.MANAGE_MEMBER]:
    "Thêm, xóa thành viên và phê duyệt yêu cầu tham gia nhóm.",
  [PermissionCode.MANAGE_DIRECTORY]:
    "Tạo, chỉnh sửa và xóa các thư mục tài liệu trong nhóm.",
  [PermissionCode.MANAGE_DOCUMENT]:
    "Chỉnh sửa, xóa và quản lý thông tin, từ khóa tài liệu.",
};

const MemberPermissionsContent: React.FC<{
  member: Member;
  classId?: string;
  availablePermissions: ClassRoleOrPermission[];
  isLoadingPermissions: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (role: MemberRole, permissions: PermissionCode[]) => Promise<void>;
}> = ({
  member,
  availablePermissions,
  isLoadingPermissions,
  isSubmitting,
  onClose,
  onSave,
}) => {
  const initialRole: MemberRole =
    member.role === "OWNER" ? "CLASS_ADMIN" : member.role;
  const [selectedRole, setSelectedRole] = useState<MemberRole>(initialRole);
  const [selectedPermissions, setSelectedPermissions] = useState<
    PermissionCode[]
  >(initialRole === "CLASS_ADMIN" ? [] : member.permissions || []);

  const handleRoleChange = (role: MemberRole) => {
    if (role === selectedRole) return;
    setSelectedRole(role);
    setSelectedPermissions([]);
  };

  const handlePermissionToggle = (code: string) => {
    if (selectedRole === "CLASS_ADMIN") return;
    const permCode = code as PermissionCode;
    setSelectedPermissions((prev) => {
      const next = prev.includes(permCode)
        ? prev.filter((c) => c !== permCode)
        : [...prev, permCode];
      if (next.length > 0 && next.length === availablePermissions.length) {
        setSelectedRole("CLASS_ADMIN");
        return [];
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(selectedRole, selectedPermissions);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <p className="text-[13px] text-[var(--ink-2)] -mt-1">
        Thiết lập vai trò và quyền hạn cho{" "}
        <span className="font-semibold text-[var(--ink-1)]">
          {member.displayName}
        </span>
        .
      </p>

      <div>
        <span className="label-ui">Vai trò trong nhóm</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            aria-pressed={selectedRole === "CLASS_MEMBER"}
            onClick={() => handleRoleChange("CLASS_MEMBER")}
            className={`flex items-start gap-2.5 p-3.5 rounded-[var(--r-control)] border text-left transition-colors ${
              selectedRole === "CLASS_MEMBER"
                ? "border-[var(--primary-border)] bg-[var(--accent-subtle)] text-[var(--accent-text)]"
                : "border-[var(--rule-md)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)] text-[var(--ink-1)]"
            }`}
          >
            <Users size={16} strokeWidth={1.75} className="shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="font-semibold text-[13px]">Quyền giới hạn</div>
              <div className="text-[12px] text-[var(--ink-2)] mt-0.5">
                Chỉ thao tác trong quyền được cấp.
              </div>
            </div>
          </button>

          <button
            type="button"
            aria-pressed={selectedRole === "CLASS_ADMIN"}
            onClick={() => handleRoleChange("CLASS_ADMIN")}
            className={`flex items-start gap-2.5 p-3.5 rounded-[var(--r-control)] border text-left transition-colors ${
              selectedRole === "CLASS_ADMIN"
                ? "border-[var(--primary-border)] bg-[var(--accent-subtle)] text-[var(--accent-text)]"
                : "border-[var(--rule-md)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)] text-[var(--ink-1)]"
            }`}
          >
            <Shield size={16} strokeWidth={1.75} className="shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="font-semibold text-[13px]">Quản trị viên</div>
              <div className="text-[12px] text-[var(--ink-2)] mt-0.5">
                Toàn quyền quản lý nhóm học.
              </div>
            </div>
          </button>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="label-ui mb-0">Cấp quyền chi tiết</span>
          {selectedRole === "CLASS_ADMIN" ? (
            <Badge tone="accent">Toàn quyền</Badge>
          ) : null}
        </div>

        <div className="space-y-2 max-h-[260px] overflow-y-auto">
          {isLoadingPermissions ? (
            <div className="py-6 flex justify-center">
              <Loader2 size={18} className="animate-spin text-[var(--ink-3)]" aria-hidden="true" />
            </div>
          ) : availablePermissions.length === 0 ? (
            <div className="py-4 text-center text-[13px] text-[var(--ink-3)] bg-[var(--bg-surface-2)] rounded-[var(--r-control)]">
              Chưa có danh mục quyền.
            </div>
          ) : (
            availablePermissions.map((permission) => {
              const isChecked =
                selectedRole === "CLASS_ADMIN" ||
                selectedPermissions.includes(permission.code as PermissionCode);
              const isDisabled = selectedRole === "CLASS_ADMIN";
              const description =
                PERMISSION_DESCRIPTIONS[permission.code] || "Quyền hệ thống.";

              return (
                <button
                  key={permission.code}
                  type="button"
                  disabled={isDisabled}
                  aria-pressed={isChecked}
                  onClick={() => handlePermissionToggle(permission.code)}
                  className={`w-full flex items-start gap-3 p-3 rounded-[var(--r-control)] border text-left transition-colors ${
                    isDisabled
                      ? "opacity-65 bg-[var(--bg-surface-2)] border-[var(--rule)] cursor-not-allowed"
                      : isChecked
                        ? "border-[var(--primary-border)] bg-[var(--accent-subtle)]"
                        : "border-[var(--rule-md)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-2)]"
                  }`}
                >
                  <span
                    className={`w-4 h-4 mt-0.5 rounded-[4px] flex items-center justify-center border shrink-0 transition-colors ${
                      isChecked
                        ? "border-[var(--accent-fill)] bg-[var(--accent-fill)] text-white"
                        : "border-[var(--rule-lg)] bg-[var(--bg-surface)]"
                    }`}
                  >
                    {isChecked ? <Check size={11} strokeWidth={2.5} aria-hidden="true" /> : null}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[13px] font-medium text-[var(--ink-1)]">
                      {permission.label}
                    </span>
                    <span className="block text-[12px] text-[var(--ink-2)] mt-0.5 leading-relaxed">
                      {description}
                    </span>
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--rule)]">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="btn-ui btn-ui-secondary"
        >
          Hủy
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-ui btn-ui-primary"
        >
          {isSubmitting ? (
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          ) : null}
          <span>{isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}</span>
        </button>
      </div>
    </form>
  );
};

export const MemberPermissionsModal = ({
  isOpen,
  onClose,
  member,
  onSave,
  isSubmitting,
}: MemberPermissionsModalProps) => {
  const { classId } = useParams<{ classId: string }>();
  const [availablePermissions, setAvailablePermissions] = useState<
    ClassRoleOrPermission[]
  >([]);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(false);

  useEffect(() => {
    if (!isOpen || !classId || availablePermissions.length > 0) return;
    let cancelled = false;
    const load = async () => {
      setIsLoadingPermissions(true);
      try {
        const response = await memberAPI.getClassRoleAndPermissionList(classId);
        if (!cancelled) setAvailablePermissions(response.permissions || []);
      } catch {
        // Leave empty state visible
      } finally {
        if (!cancelled) setIsLoadingPermissions(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [isOpen, classId, availablePermissions.length]);

  return (
    <Modal
      isOpen={isOpen && Boolean(member)}
      onClose={onClose}
      title="Phân quyền thành viên"
    >
      {member ? (
        <MemberPermissionsContent
          key={member.userId}
          member={member}
          classId={classId}
          availablePermissions={availablePermissions}
          isLoadingPermissions={isLoadingPermissions}
          isSubmitting={isSubmitting}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </Modal>
  );
};
