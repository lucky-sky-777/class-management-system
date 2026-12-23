import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Icons } from "@shared/components/icons";
import { cn } from "@/lib/cn";
import type {
  Member,
  MemberRole,
  ClassRoleOrPermission,
} from "@features/member/types";
import { PermissionCode } from "@shared/domain/enums";
import { Badge, Button, Checkbox, LoadingState, Modal } from "@shared/components/ui";
import { memberAPI } from "@features/member/api";

interface MemberPermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: Member | null;
  canAssignAdmin?: boolean;
  onSave: (role: MemberRole, permissions: PermissionCode[]) => Promise<void>;
  isSubmitting: boolean;
}

const PERMISSION_DESCRIPTIONS: Record<string, string> = {
  [PermissionCode.MANAGE_MEMBER]:
    "Thêm, xóa thành viên và phê duyệt yêu cầu tham gia nhóm.",
  [PermissionCode.MANAGE_DIRECTORY]:
    "Tạo, chỉnh sửa và xóa các thư mục tài liệu trong nhóm.",
  [PermissionCode.MANAGE_DOCUMENT]:
    "Chỉnh sửa, xóa và quản lý thông tin tài liệu trong nhóm.",
};

export const MemberPermissionsModal: React.FC<MemberPermissionsModalProps> = ({
  isOpen,
  onClose,
  member,
  canAssignAdmin = false,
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
      canAssignAdmin={canAssignAdmin}
      onSave={onSave}
      isSubmitting={isSubmitting}
    />
  );
};

const MemberPermissionsModalContent: React.FC<
  Omit<MemberPermissionsModalProps, "member"> & { member: Member }
> = ({ isOpen, onClose, member, canAssignAdmin = false, onSave, isSubmitting }) => {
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
    if (role === "CLASS_ADMIN" && !canAssignAdmin) return;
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

      if (
        canAssignAdmin &&
        next.length > 0 &&
        next.length === availablePermissions.length
      ) {
        setSelectedRole("CLASS_ADMIN");
        return [];
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAssignAdmin && selectedRole === "CLASS_ADMIN") return;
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
          <strong className="font-semibold text-ink">{member.displayName}</strong>.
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
        <fieldset className="space-y-2">
          <legend className="text-[13px] font-medium text-ink">
            Vai trò trong nhóm
          </legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={selectedRole === "CLASS_MEMBER"}
              onClick={() => handleRoleChange("CLASS_MEMBER")}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-ui-card border p-3.5 text-left transition-colors",
                selectedRole === "CLASS_MEMBER"
                  ? "border-accent-strong bg-accent/[0.1]"
                  : "border-hairline bg-surface hover:bg-canvas-subtle",
              )}
            >
              <Icons.Users
                size={18}
                className={cn(
                  "mt-0.5 shrink-0",
                  selectedRole === "CLASS_MEMBER" ? "text-accent-strong" : "text-ink-3",
                )}
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-ink">Quyền giới hạn</div>
                <p className="mt-0.5 text-xs text-ink-2">
                  Chỉ thao tác trong các quyền được cấp.
                </p>
              </div>
            </button>

            <button
              type="button"
              disabled={!canAssignAdmin}
              aria-pressed={selectedRole === "CLASS_ADMIN"}
              onClick={() => handleRoleChange("CLASS_ADMIN")}
              title={
                !canAssignAdmin
                  ? "Chỉ trưởng nhóm có thể bổ nhiệm quản trị viên"
                  : undefined
              }
              className={cn(
                "flex items-start gap-3 rounded-ui-card border p-3.5 text-left transition-colors",
                !canAssignAdmin
                  ? "cursor-not-allowed border-hairline bg-canvas-subtle opacity-60"
                  : "cursor-pointer",
                canAssignAdmin && selectedRole === "CLASS_ADMIN"
                  ? "border-accent-strong bg-accent/[0.1]"
                  : canAssignAdmin && "border-hairline bg-surface hover:bg-canvas-subtle",
              )}
            >
              <Icons.Shield
                size={18}
                className={cn(
                  "mt-0.5 shrink-0",
                  selectedRole === "CLASS_ADMIN" ? "text-accent-strong" : "text-ink-3",
                )}
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-ink">Quyền quản trị</div>
                <p className="mt-0.5 text-xs text-ink-2">
                  {canAssignAdmin
                    ? "Toàn quyền quản lý thành viên và tài liệu."
                    : "Chỉ trưởng nhóm mới có thể bổ nhiệm vai trò này."}
                </p>
              </div>
            </button>
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <legend className="text-[13px] font-medium text-ink">
              Cấp quyền chi tiết
            </legend>
            {selectedRole === "CLASS_ADMIN" && (
              <Badge variant="info">Đã có toàn quyền</Badge>
            )}
          </div>

          {isLoadingPermissions ? (
            <LoadingState size="sm" label="Đang tải danh sách quyền…" />
          ) : availablePermissions.length === 0 ? (
            <p className="rounded-ui-card border border-hairline bg-canvas-subtle py-4 text-center text-sm text-ink-2">
              Không có dữ liệu quyền.
            </p>
          ) : (
            <div className="divide-y divide-hairline overflow-hidden rounded-ui-card border border-hairline bg-surface">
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
                  <div key={permission.code} className="px-4 py-3">
                    <Checkbox
                      checked={isChecked}
                      disabled={isDisabled}
                      onChange={() => handlePermissionToggle(permission.code)}
                      label={
                        <span>
                          <span className="block text-sm font-medium text-ink">
                            {permission.label}
                          </span>
                          <span className="block text-xs text-ink-2">
                            {description}
                          </span>
                        </span>
                      }
                    />
                  </div>
                );
              })}
            </div>
          )}
        </fieldset>
      </form>
    </Modal>
  );
};
