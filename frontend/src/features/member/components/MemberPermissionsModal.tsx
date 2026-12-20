import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Checkbox, Icons } from "@/components/lg";
import { cn } from "@/lib/cn";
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
          <strong className="font-medium text-ink">{member.displayName}</strong>.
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
          <legend className="text-ui-subhead text-ink-2">Vai trò trong lớp</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={selectedRole === "CLASS_MEMBER"}
              onClick={() => handleRoleChange("CLASS_MEMBER")}
              className={cn(
                "lg-press flex items-start gap-3 rounded-ui-card p-3.5 text-left transition-shadow duration-fast",
                selectedRole === "CLASS_MEMBER"
                  ? "bg-accent/8 ring-1 ring-accent-strong"
                  : "border border-hairline-strong bg-surface hover:bg-ink/[0.025]",
              )}
            >
              <Icons.Users size={18} className="mt-0.5 shrink-0 text-ink-2" />
              <div className="min-w-0">
                <div className="text-ui-headline text-ink">Quyền giới hạn</div>
                <p className="mt-0.5 text-ui-caption text-ink-2">
                  Chỉ thao tác trong các quyền được cấp.
                </p>
              </div>
            </button>

            <button
              type="button"
              aria-pressed={selectedRole === "CLASS_ADMIN"}
              onClick={() => handleRoleChange("CLASS_ADMIN")}
              className={cn(
                "lg-press flex items-start gap-3 rounded-ui-card p-3.5 text-left transition-shadow duration-fast",
                selectedRole === "CLASS_ADMIN"
                  ? "bg-accent/8 ring-1 ring-accent-strong"
                  : "border border-hairline-strong bg-surface hover:bg-ink/[0.025]",
              )}
            >
              <Icons.Shield size={18} className="mt-0.5 shrink-0 text-ink-2" />
              <div className="min-w-0">
                <div className="text-ui-headline text-ink">Quyền quản trị</div>
                <p className="mt-0.5 text-ui-caption text-ink-2">
                  Toàn quyền quản lý thành viên và tài liệu.
                </p>
              </div>
            </button>
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <legend className="text-ui-subhead text-ink-2">
              Cấp quyền chi tiết
            </legend>
            {selectedRole === "CLASS_ADMIN" && (
              <Badge variant="info">Đã có toàn quyền</Badge>
            )}
          </div>

          {isLoadingPermissions ? (
            <LoadingState size="sm" label="Đang tải danh sách quyền…" />
          ) : availablePermissions.length === 0 ? (
            <p className="rounded-ui-card bg-surface-2 py-4 text-center text-ui-callout text-ink-2">
              Không có dữ liệu quyền.
            </p>
          ) : (
            <div className="divide-y divide-hairline rounded-ui-card bg-surface shadow-hairline">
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
                  <div key={permission.code} className="px-3.5 py-3">
                    <Checkbox
                      checked={isChecked}
                      disabled={isDisabled}
                      onChange={() => handlePermissionToggle(permission.code)}
                      label={
                        <span>
                          <span className="block text-ui-headline text-ink">
                            {permission.label}
                          </span>
                          <span className="block text-ui-caption text-ink-2">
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
