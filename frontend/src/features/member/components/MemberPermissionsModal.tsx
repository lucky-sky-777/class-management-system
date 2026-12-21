import React, { useState, useEffect } from "react";
import { Shield, Users, Check, Loader2 } from "lucide-react";
import { useParams } from "react-router-dom";
import { Modal } from "@shared/components/ui/Modal";
import { Button } from "@shared/components/ui/Button";
import { Badge } from "@shared/components/ui/Badge";
import type {
  Member,
  MemberRole,
  ClassRoleOrPermission,
} from "@features/member/types";
import { PermissionCode } from "@shared/domain/enums";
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
    "Chỉnh sửa, xóa và quản lý metadata, từ khóa tài liệu trong lớp.",
};

const MemberPermissionsForm: React.FC<{
  member: Member;
  onClose: () => void;
  onSave: (role: MemberRole, permissions: PermissionCode[]) => Promise<void>;
  isSubmitting: boolean;
}> = ({ member, onClose, onSave, isSubmitting }) => {
  const { classId } = useParams<{ classId: string }>();
  const initialRole: MemberRole =
    member.role === "OWNER" ? "CLASS_ADMIN" : member.role;

  const [availablePermissions, setAvailablePermissions] = useState<
    ClassRoleOrPermission[]
  >([]);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(
    Boolean(classId),
  );
  const [selectedRole, setSelectedRole] = useState<MemberRole>(initialRole);
  const [selectedPermissions, setSelectedPermissions] = useState<
    PermissionCode[]
  >(initialRole === "CLASS_ADMIN" ? [] : member.permissions || []);

  useEffect(() => {
    if (!classId) return;
    let active = true;
    memberAPI
      .getClassRoleAndPermissionList(classId)
      .then((response) => {
        if (active) setAvailablePermissions(response.permissions || []);
      })
      .catch((error) => {
        console.error("Lỗi lấy danh mục quyền:", error);
      })
      .finally(() => {
        if (active) setIsLoadingPermissions(false);
      });
    return () => {
      active = false;
    };
  }, [classId]);

  const handleRoleChange = (role: MemberRole) => {
    if (role === selectedRole) return;
    setSelectedRole(role);
    setSelectedPermissions([]);
  };

  const handlePermissionToggle = (code: string) => {
    if (selectedRole === "CLASS_ADMIN") return;

    const permCode = code as PermissionCode;
    setSelectedPermissions((prev) => {
      const newPerms = prev.includes(permCode)
        ? prev.filter((c) => c !== permCode)
        : [...prev, permCode];

      if (
        newPerms.length > 0 &&
        newPerms.length === availablePermissions.length
      ) {
        setSelectedRole("CLASS_ADMIN");
        return [];
      }
      return newPerms;
    });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    await onSave(selectedRole, selectedPermissions);
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Phân quyền thành viên"
      description={
        <>
          Thiết lập vai trò và quyền hạn cho{" "}
          <span className="font-medium text-[var(--ink-1)]">
            {member.displayName}
          </span>
        </>
      }
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Hủy bỏ
          </Button>
          <Button
            variant="accent"
            size="sm"
            onClick={() => void handleSubmit()}
            disabled={isSubmitting}
            isLoading={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            ) : null}
            <span>{isSubmitting ? "Đang lưu…" : "Lưu thay đổi"}</span>
          </Button>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        <fieldset className="space-y-2.5">
          <legend className="text-[12px] font-medium text-[var(--ink-2)]">
            Vai trò trong lớp
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              aria-pressed={selectedRole === "CLASS_MEMBER"}
              onClick={() => handleRoleChange("CLASS_MEMBER")}
              className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-colors ${
                selectedRole === "CLASS_MEMBER"
                  ? "border-[var(--primary-text)] bg-[var(--primary-fill)] text-[var(--primary-text)]"
                  : "border-[var(--rule)] hover:bg-[var(--bg-surface-2)] text-[var(--ink-1)]"
              }`}
            >
              <Users className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[13px] font-medium">Quyền giới hạn</div>
                <div
                  className={`text-xs mt-0.5 ${
                    selectedRole === "CLASS_MEMBER"
                      ? "text-[var(--primary-text)]/80"
                      : "text-[var(--ink-3)]"
                  }`}
                >
                  Chỉ thao tác trong quyền được cấp.
                </div>
              </div>
            </button>

            <button
              type="button"
              aria-pressed={selectedRole === "CLASS_ADMIN"}
              onClick={() => handleRoleChange("CLASS_ADMIN")}
              className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-colors ${
                selectedRole === "CLASS_ADMIN"
                  ? "border-[var(--primary-text)] bg-[var(--primary-fill)] text-[var(--primary-text)]"
                  : "border-[var(--rule)] hover:bg-[var(--bg-surface-2)] text-[var(--ink-1)]"
              }`}
            >
              <Shield className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-[13px] font-medium">Quyền quản trị</div>
                <div
                  className={`text-xs mt-0.5 ${
                    selectedRole === "CLASS_ADMIN"
                      ? "text-[var(--primary-text)]/80"
                      : "text-[var(--ink-3)]"
                  }`}
                >
                  Toàn quyền quản lý lớp học.
                </div>
              </div>
            </button>
          </div>
        </fieldset>

        <fieldset className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <legend className="text-[12px] font-medium text-[var(--ink-2)]">
              Cấp quyền chi tiết
            </legend>
            {selectedRole === "CLASS_ADMIN" ? (
              <Badge tone="accent">Đã có toàn quyền</Badge>
            ) : null}
          </div>

          <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
            {isLoadingPermissions ? (
              <div className="py-6 flex justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-[var(--rule)] border-t-[var(--primary)]" />
              </div>
            ) : availablePermissions.length === 0 ? (
              <div className="py-4 text-center text-[13px] text-[var(--ink-3)] bg-[var(--bg-surface-2)] rounded-xl">
                Không có dữ liệu quyền.
              </div>
            ) : (
              availablePermissions.map((permission) => {
                const isChecked =
                  selectedRole === "CLASS_ADMIN" ||
                  selectedPermissions.includes(
                    permission.code as PermissionCode,
                  );
                const isDisabled = selectedRole === "CLASS_ADMIN";
                const description =
                  PERMISSION_DESCRIPTIONS[permission.code] || "Quyền hệ thống.";

                return (
                  <button
                    key={permission.code}
                    type="button"
                    role="checkbox"
                    aria-checked={isChecked}
                    disabled={isDisabled}
                    onClick={() => handlePermissionToggle(permission.code)}
                    className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border transition-colors ${
                      isDisabled
                        ? "opacity-60 bg-[var(--bg-surface-2)] border-[var(--rule)] cursor-not-allowed"
                        : isChecked
                          ? "border-[var(--primary-border)] bg-[var(--primary-fill)] cursor-pointer"
                          : "border-[var(--rule)] hover:bg-[var(--bg-surface-2)] cursor-pointer"
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-4 h-4 rounded-[5px] flex items-center justify-center border shrink-0 transition-colors ${
                        isChecked
                          ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                          : "border-[var(--rule-md)] bg-[var(--bg-surface)]"
                      }`}
                      aria-hidden="true"
                    >
                      {isChecked ? <Check size={12} strokeWidth={2.5} /> : null}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span
                        className={`block text-[13px] font-medium ${
                          isChecked
                            ? "text-[var(--primary-text)]"
                            : "text-[var(--ink-1)]"
                        }`}
                      >
                        {permission.label}
                      </span>
                      <span className="block text-xs text-[var(--ink-3)] mt-0.5 leading-5">
                        {description}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
};

export const MemberPermissionsModal = ({
  isOpen,
  member,
  onClose,
  onSave,
  isSubmitting,
}: MemberPermissionsModalProps) => {
  if (!isOpen || !member) return null;
  return (
    <MemberPermissionsForm
      key={String(member.userId)}
      member={member}
      onClose={onClose}
      onSave={onSave}
      isSubmitting={isSubmitting}
    />
  );
};
