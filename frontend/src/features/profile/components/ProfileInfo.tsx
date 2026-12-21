import React from "react";
import { Badge, Button, Card, CardBody, CardHeader } from "@shared/components/ui";
import { Icons } from "@shared/components/icons";
import type { UserProfile } from "@/features/profile/types";

interface ProfileInfoProps {
  profile: UserProfile;
  isOwnProfile?: boolean;
  onEditClick?: () => void;
}

export const ProfileInfo: React.FC<ProfileInfoProps> = ({
  profile,
  isOwnProfile = true,
  onEditClick,
}) => {
  const items = [
    {
      label: "Tên người dùng",
      value: profile.username ? `@${profile.username}` : "Chưa cập nhật",
    },
    {
      label: "Trường học",
      value: profile.school || "Chưa cập nhật",
    },
    {
      label: "Chuyên ngành",
      value: profile.major || "Chưa cập nhật",
    },
    {
      label: "Số điện thoại",
      value: profile.phone || "Chưa cập nhật",
    },
  ];

  return (
    <Card as="section">
      <CardHeader>
        <div>
          <h2 className="text-sm font-semibold text-ink">Thông tin cá nhân</h2>
          <p className="mt-0.5 text-xs text-ink-2">Hồ sơ học tập và liên hệ</p>
        </div>
        {isOwnProfile && onEditClick && (
          <Button
            variant="ghost"
            size="iconSm"
            onClick={onEditClick}
            aria-label="Chỉnh sửa thông tin cá nhân"
            title="Chỉnh sửa"
          >
            <Icons.Edit size={15} />
          </Button>
        )}
      </CardHeader>

      <CardBody className="space-y-5">
        <dl className="divide-y divide-hairline text-sm">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex flex-col gap-0.5 py-2.5 first:pt-0 last:pb-0"
            >
              <dt className="text-xs font-medium text-ink-3">{item.label}</dt>
              <dd className="break-words font-medium text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>

        <div className="space-y-2.5 border-t border-hairline pt-4">
          <h3 className="text-xs font-medium text-ink-3">Chủ đề quan tâm</h3>

          {profile.topics && profile.topics.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {profile.topics.map((topic) => (
                <Badge key={topic.id} variant="neutral">
                  {topic.name}
                </Badge>
              ))}
            </div>
          ) : isOwnProfile && onEditClick ? (
            <button
              type="button"
              onClick={onEditClick}
              className="cursor-pointer text-xs font-medium text-accent-strong hover:underline"
            >
              Thêm chủ đề quan tâm để nhận gợi ý phù hợp hơn
            </button>
          ) : (
            <p className="text-xs text-ink-2">Chưa chọn chủ đề nào.</p>
          )}
        </div>
      </CardBody>
    </Card>
  );
};
