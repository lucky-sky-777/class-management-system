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
import { Button } from "@shared/components/Button";

interface MemberPermissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: Member | null;
  onSave: (role: MemberRole, permissions: PermissionCode[]) => Promise<void>;
  isSubmitting: boolean;
}

const PERMISSION_DESCRIPTIONS: Record<string, string> = {
  [PermissionCode.MANAGE_ACTIVITY]:
    "Tạo và phê duyệt đăng ký hoạt động, quản lý điểm rèn luyện.",
  [PermissionCode.MANAGE_GROUP]:
    "Tạo, chỉnh sửa tổ và quản lý sơ đồ chỗ ngồi của lớp.",
  [PermissionCode.MANAGE_FUND]:
    "Quản lý quỹ lớp, tạo yêu cầu đóng góp và phê duyệt hóa đơn.",
  [PermissionCode.MANAGE_ABSENCE_REQUEST]:
    "Phê duyệt hoặc từ chối các đơn xin nghỉ học của thành viên.",
  [PermissionCode.MANAGE_POINT]:
    "Ghi nhận điểm thi đua cho các cá nhân và tổ chức trong lớp.",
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
  const [selectedPermissions, setSelectedPermissions] = useState<
    PermissionCode[]
  >([]);

  useEffect(() => {
    const fetchPermissions = async () => {
      if (isOpen && classId && availablePermissions.length === 0) {
        setIsLoadingPermissions(true);
        try {
          const response =
            await memberAPI.getClassRoleAndPermissionList(classId);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(selectedRole, selectedPermissions);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title={
        <div>
          <div>Phân quyền thành viên</div>
          <p className="text-xs font-normal text-[var(--ink-3)] mt-0.5">
            Thiết lập vai trò cho{" "}
            <strong className="text-[var(--ink-1)]">
              {member.displayName}
            </strong>
          </p>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2.5">
          <span className="input-label block">Vai trò trong lớp</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleRoleChange("CLASS_MEMBER")}
              aria-pressed={selectedRole === "CLASS_MEMBER"}
              className={`flex items-start gap-3 p-3.5 rounded-[var(--r-lg)] border text-left transition-colors ${
                selectedRole === "CLASS_MEMBER"
                  ? "border-[var(--primary)] bg-[var(--primary-fill)] text-[var(--primary-text)]"
                  : "border-[var(--rule)] hover:bg-[var(--bg-surface-2)] text-[var(--ink-1)]"
              }`}
            >
              <Users className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-semibold text-sm">Quyền giới hạn</div>
                <div className="text-xs text-[var(--ink-2)] mt-0.5">
                  Chỉ thao tác trong các quyền được cấp.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleRoleChange("CLASS_ADMIN")}
              aria-pressed={selectedRole === "CLASS_ADMIN"}
              className={`flex items-start gap-3 p-3.5 rounded-[var(--r-lg)] border text-left transition-colors ${
                selectedRole === "CLASS_ADMIN"
                  ? "border-[var(--primary)] bg-[var(--primary-fill)] text-[var(--primary-text)]"
                  : "border-[var(--rule)] hover:bg-[var(--bg-surface-2)] text-[var(--ink-1)]"
              }`}
            >
              <Shield className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="font-semibold text-sm">Quyền quản trị</div>
                <div className="text-xs text-[var(--ink-2)] mt-0.5">
                  Quản trị viên có toàn quyền quản lý lớp.
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="input-label">Cấp quyền chi tiết</span>
            {selectedRole === "CLASS_ADMIN" && (
              <span className="pill pill-blue text-[11px] py-0.5">
                Đã có toàn quyền
              </span>
            )}
          </div>

          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1 overscroll-contain">
            {isLoadingPermissions ? (
              <div className="py-6 flex justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-[var(--primary)]" />
              </div>
            ) : availablePermissions.length === 0 ? (
              <div className="py-4 text-center text-sm text-[var(--ink-3)] bg-[var(--bg-surface-2)] rounded-[var(--r-md)]">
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
                    disabled={isDisabled}
                    onClick={() => handlePermissionToggle(permission.code)}
                    aria-pressed={isChecked}
                    className={`w-full text-left flex items-start gap-3 p-3.5 rounded-[var(--r-lg)] border transition-colors ${
                      isDisabled
                        ? "opacity-60 bg-[var(--bg-surface-2)] border-[var(--rule)] cursor-not-allowed"
                        : isChecked
                          ? "border-[var(--primary-border)] bg-[var(--primary-fill)]"
                          : "border-[var(--rule)] hover:bg-[var(--bg-surface-2)]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-[var(--r-sm)] flex items-center justify-center border shrink-0 transition-colors ${
                        isChecked
                          ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                          : "border-[var(--rule-lg)] bg-[var(--bg-surface)]"
                      }`}
                      aria-hidden="true"
                    >
                      {isChecked && <Check className="w-3.5 h-3.5 stroke-[2.5px]" />}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div
                        className={`font-semibold text-sm ${
                          isChecked
                            ? "text-[var(--primary-text)]"
                            : "text-[var(--ink-1)]"
                        }`}
                      >
                        {permission.label}
                      </div>
                      <div className="text-xs text-[var(--ink-2)] mt-0.5 leading-relaxed">
                        {description}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--rule)]">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            {isSubmitting ? "Đang lưu…" : "Lưu thay đổi"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
