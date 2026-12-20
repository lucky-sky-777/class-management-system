import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Badge, Button, Checkbox, Icons } from "@/components/lg";
import { Modal } from "@shared/components/ui/Modal";
import type {
  Member,
  MemberRole,
  ClassRoleOrPermission,
} from "@features/member/types";
import { PermissionCode } from "@shared/domain/enums";
import { memberAPI } from "@features/member/api";
import { cn } from "@/lib/cn";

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

  const [selectedRole, setSelectedRole] = useState<MemberRole>("CLASS_MEMBER");
  const [selectedPermissions, setSelectedPermissions] = useState<PermissionCode[]>([]);

  useEffect(() => {
    const fetchPermissions = async () => {
      if (isOpen && classId && availablePermissions.length === 0) {
        setIsLoadingPermissions(true);
        try {
          const response = await memberAPI.getClassRoleAndPermissionList(classId);
          setAvailablePermissions(response.permissions || []);
        } catch (error) {
          console.error("Lỗi lấy danh mục quyền:", error);
        } finally {
          setIsLoadingPermissions(false);
        }
      }
    };
    fetchPermissions();
  }, [isOpen, classId, availablePermissions.length]);

  useEffect(() => {
    if (member) {
      const currentRole = member.role === "OWNER" ? "CLASS_ADMIN" : member.role;
      setSelectedRole(currentRole);
      setSelectedPermissions(
        currentRole === "CLASS_ADMIN" ? [] : member.permissions || [],
      );
    }
  }, [member, isOpen]);

  if (!member) return null;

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

      if (newPerms.length > 0 && newPerms.length === availablePermissions.length) {
        setSelectedRole("CLASS_ADMIN");
        return [];
      }
      return newPerms;
    });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    await onSave(selectedRole, selectedPermissions);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Phân quyền thành viên"
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            size="ui"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="accent"
            size="ui"
            onClick={() => handleSubmit()}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <p className="text-ui-callout text-ink-2">
          Thiết lập vai trò và quyền hạn cho{" "}
          <span className="font-medium text-ink">{member.displayName}</span>.
        </p>

        <div className="flex flex-col gap-2">
          <span className="text-ui-subhead text-ink-2">Vai trò trong lớp</span>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleRoleChange("CLASS_MEMBER")}
              className={cn(
                "flex items-start gap-2.5 rounded-ui-card p-3.5 text-left transition-colors",
                selectedRole === "CLASS_MEMBER"
                  ? "border-2 border-accent-strong bg-accent/10 text-ink"
                  : "border border-hairline bg-surface-2 text-ink hover:bg-ink/[0.05]",
              )}
            >
              <Icons.Users
                size={18}
                className={cn(
                  "mt-0.5 shrink-0",
                  selectedRole === "CLASS_MEMBER" ? "text-accent-strong" : "text-ink-2",
                )}
              />
              <div>
                <p className="text-ui-headline">Quyền giới hạn</p>
                <p className="mt-0.5 text-ui-caption text-ink-2">
                  Chỉ thao tác trong quyền được cấp.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange("CLASS_ADMIN")}
              className={cn(
                "flex items-start gap-2.5 rounded-ui-card p-3.5 text-left transition-colors",
                selectedRole === "CLASS_ADMIN"
                  ? "border-2 border-accent-strong bg-accent/10 text-ink"
                  : "border border-hairline bg-surface-2 text-ink hover:bg-ink/[0.05]",
              )}
            >
              <Icons.ShieldCheck
                size={18}
                className={cn(
                  "mt-0.5 shrink-0",
                  selectedRole === "CLASS_ADMIN" ? "text-accent-strong" : "text-ink-2",
                )}
              />
              <div>
                <p className="text-ui-headline">Quyền quản trị</p>
                <p className="mt-0.5 text-ui-caption text-ink-2">
                  Quản trị viên có toàn quyền quản lý lớp.
                </p>
              </div>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-ui-subhead text-ink-2">Cấp quyền chi tiết</span>
            {selectedRole === "CLASS_ADMIN" && (
              <Badge tone="info" dot={false}>
                Đã có toàn quyền
              </Badge>
            )}
          </div>

          <div className="max-h-64 divide-y divide-hairline overflow-y-auto rounded-ui-card border border-hairline bg-surface-2/50">
            {isLoadingPermissions ? (
              <div className="flex items-center justify-center py-6">
                <div className="size-5 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
              </div>
            ) : availablePermissions.length === 0 ? (
              <p className="p-4 text-center text-ui-callout text-ink-2">
                Không có dữ liệu quyền.
              </p>
            ) : (
              availablePermissions.map((permission) => {
                const isChecked =
                  selectedRole === "CLASS_ADMIN" ||
                  selectedPermissions.includes(permission.code as PermissionCode);
                const isDisabled = selectedRole === "CLASS_ADMIN";
                const description =
                  PERMISSION_DESCRIPTIONS[permission.code] || "Quyền hệ thống.";

                return (
                  <div key={permission.code} className="px-3.5 py-3">
                    <Checkbox
                      checked={isChecked}
                      disabled={isDisabled}
                      onChange={() => handlePermissionToggle(permission.code)}
                      label={
                        <div className="flex flex-col">
                          <span className="text-ui-headline text-ink">
                            {permission.label}
                          </span>
                          <span className="text-ui-caption text-ink-2">
                            {description}
                          </span>
                        </div>
                      }
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>
      </form>
    </Modal>
  );
};
