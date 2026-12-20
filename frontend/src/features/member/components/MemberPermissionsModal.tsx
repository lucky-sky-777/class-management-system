import React, { useState, useEffect } from "react";
import { Shield, Users, Check } from "lucide-react";
import { useParams } from "react-router-dom";
import type {
  Member,
  MemberRole,
  ClassRoleOrPermission,
} from "@features/member/types";
import { PermissionCode } from "@shared/domain/enums";
import { Badge, Button, LoadingState, Modal } from "@shared/components/ui";
import { memberAPI } from "@features/member/api";

interface MemberPermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: Member | null;
  onSave: (role: MemberRole, permissions: PermissionCode[]) => Promise<void>;
  isSubmitting: boolean;
}

const PERMISSION_DESCRIPTIONS: Record<string, string> = {
  [PermissionCode.MANAGE_MEMBER]:
    "Thêm, xóa thành viên và phê duyệt yêu cầu tham gia lớp.",
  [PermissionCode.MANAGE_DIRECTORY]:
    "Tạo, chỉnh sửa và xóa các thư mục tài liệu trong lớp.",
  [PermissionCode.MANAGE_DOCUMENT]:
    "Chỉnh sửa, xóa và quản lý thông tin tài liệu trong lớp.",
};

export const MemberPermissionsModal: React.FC<MemberPermissionsModalProps> = ({
  isOpen,
  onClose,
  member,
  onSave,
  isSubmitting,
}) => {
  if (!member || !isOpen) return null;

  return (
    <MemberPermissionsModalContent
      key={String(member.userId)}
      isOpen={isOpen}
      onClose={onClose}
      member={member}
      onSave={onSave}
      isSubmitting={isSubmitting}
    />
  );
};

const MemberPermissionsModalContent: React.FC<
  Omit<MemberPermissionsModalProps, "member"> & { member: Member }
> = ({ isOpen, onClose, member, onSave, isSubmitting }) => {
  const { classId } = useParams<{ classId: string }>();

  const [availablePermissions, setAvailablePermissions] = useState<
    ClassRoleOrPermission[]
  >([]);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(Boolean(classId));

  const currentRole: MemberRole =
    member.role === "OWNER" ? "CLASS_ADMIN" : member.role;
  const [selectedRole, setSelectedRole] = useState<MemberRole>(currentRole);
  const [selectedPermissions, setSelectedPermissions] = useState<
    PermissionCode[]
  >(currentRole === "CLASS_ADMIN" ? [] : member.permissions || []);

  useEffect(() => {
    if (!classId) return;
    let cancelled = false;
    memberAPI
      .getClassRoleAndPermissionList(classId)
      .then((response) => {
        if (!cancelled) setAvailablePermissions(response.permissions || []);
      })
      .catch((error) => {
        console.error("Lỗi lấy danh mục quyền:", error);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPermissions(false);
      });

    return () => {
      cancelled = true;
    };
  }, [classId]);

  const handleRoleChange = (role: MemberRole) => {
    if (role === selectedRole) return;
    setSelectedRole(role);
    if (role === "CLASS_MEMBER") {
      setSelectedPermissions(member.permissions || []);
    } else {
      setSelectedPermissions([]);
    }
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
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      closeOnBackdrop={!isSubmitting}
      size="md"
      mobileSheet
      title="Phân quyền thành viên"
      subtitle={
        <>
          Thiết lập vai trò và quyền hạn cho{" "}
          <strong className="text-[var(--ink-1)]">{member.displayName}</strong>
        </>
      }
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button
            type="submit"
            form="member-permissions-form"
            variant="primary"
            isLoading={isSubmitting}
            loadingText="Đang lưu…"
          >
            Lưu thay đổi
          </Button>
        </div>
      }
    >
      <form
        id="member-permissions-form"
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <fieldset className="space-y-2.5">
          <legend className="text-xs font-semibold text-[var(--ink-2)] mb-1">
            Vai trò trong lớp
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              aria-pressed={selectedRole === "CLASS_MEMBER"}
              onClick={() => handleRoleChange("CLASS_MEMBER")}
              className={[
                "flex items-start gap-3 p-3.5 rounded-[var(--r-lg)] border text-left",
                "transition-[background-color,border-color,color,transform] duration-140 active:scale-[0.98]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                selectedRole === "CLASS_MEMBER"
                  ? "border-[var(--primary)] bg-[var(--primary-fill)] text-[var(--primary-text)]"
                  : "border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)] text-[var(--ink-1)]",
              ].join(" ")}
            >
              <Users className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <div className="font-semibold text-sm">Quyền giới hạn</div>
                <p className="text-xs text-[var(--ink-2)] mt-0.5 leading-snug">
                  Chỉ thao tác trong các quyền được cấp.
                </p>
              </div>
            </button>

            <button
              type="button"
              aria-pressed={selectedRole === "CLASS_ADMIN"}
              onClick={() => handleRoleChange("CLASS_ADMIN")}
              className={[
                "flex items-start gap-3 p-3.5 rounded-[var(--r-lg)] border text-left",
                "transition-[background-color,border-color,color,transform] duration-140 active:scale-[0.98]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]",
                selectedRole === "CLASS_ADMIN"
                  ? "border-[var(--primary)] bg-[var(--primary-fill)] text-[var(--primary-text)]"
                  : "border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)] text-[var(--ink-1)]",
              ].join(" ")}
            >
              <Shield className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <div className="font-semibold text-sm">Quyền quản trị</div>
                <p className="text-xs text-[var(--ink-2)] mt-0.5 leading-snug">
                  Toàn quyền quản lý thành viên và tài liệu.
                </p>
              </div>
            </button>
          </div>
        </fieldset>

        <fieldset className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <legend className="text-xs font-semibold text-[var(--ink-2)]">
              Cấp quyền chi tiết
            </legend>
            {selectedRole === "CLASS_ADMIN" && (
              <Badge variant="primary">Đã có toàn quyền</Badge>
            )}
          </div>

          {isLoadingPermissions ? (
            <LoadingState size="sm" label="Đang tải danh sách quyền…" />
          ) : availablePermissions.length === 0 ? (
            <p className="py-4 text-center text-sm text-[var(--ink-3)] bg-[var(--bg-surface-2)] rounded-[var(--r-lg)]">
              Không có dữ liệu quyền.
            </p>
          ) : (
            <div className="space-y-2">
              {availablePermissions.map((permission) => {
                const isDisabled = selectedRole === "CLASS_ADMIN";
                const isChecked =
                  isDisabled ||
                  selectedPermissions.includes(
                    permission.code as PermissionCode,
                  );
                const description =
                  PERMISSION_DESCRIPTIONS[permission.code] || "Quyền hệ thống.";

                return (
                  <label
                    key={permission.code}
                    className={[
                      "flex items-start gap-3 p-3.5 rounded-[var(--r-lg)] border transition-[background-color,border-color] duration-140 select-none",
                      isDisabled
                        ? "opacity-65 bg-[var(--bg-surface-2)] border-[var(--rule)] cursor-not-allowed"
                        : isChecked
                          ? "border-[var(--primary-border)] bg-[var(--primary-fill)] cursor-pointer"
                          : "border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)] cursor-pointer",
                    ].join(" ")}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled={isDisabled}
                      onChange={() => handlePermissionToggle(permission.code)}
                      className="sr-only peer"
                    />
                    <span
                      aria-hidden="true"
                      className={[
                        "w-5 h-5 mt-0.5 rounded-[var(--r-xs)] flex items-center justify-center border shrink-0 transition-[background-color,border-color] duration-140 peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--primary)] peer-focus-visible:ring-offset-1",
                        isChecked
                          ? "border-[var(--primary-solid)] bg-[var(--primary-solid)] text-white"
                          : "border-[var(--ink-3)] bg-[var(--bg-surface)]",
                      ].join(" ")}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                    </span>
                    <div className="flex-1 min-w-0">
                      <span
                        className={`block font-semibold text-sm ${
                          isChecked ? "text-[var(--primary-text)]" : "text-[var(--ink-1)]"
                        }`}
                      >
                        {permission.label}
                      </span>
                      <span className="block text-xs text-[var(--ink-2)] mt-0.5 leading-snug">
                        {description}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </fieldset>
      </form>
    </Modal>
  );
};
