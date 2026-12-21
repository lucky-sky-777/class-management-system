import React from "react";
import * as Icons from "@/components/lg/icons";
import { Badge, Button, Card, CardBody, CardHeader } from "@shared/components/ui";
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
    <Card>
      <CardHeader className="items-center">
        <div>
          <h2 className="text-sm font-semibold text-ink">Thông tin cá nhân</h2>
          <p className="mt-0.5 text-xs text-ink-3">
            Hồ sơ học tập và liên hệ
          </p>
        </div>

        {isOwnProfile && onEditClick && (
          <Button
            variant="ghost"
            size="iconSm"
            onClick={onEditClick}
            aria-label="Chỉnh sửa thông tin cá nhân"
            title="Chỉnh sửa hồ sơ"
          >
            <Icons.Edit size={15} />
          </Button>
        )}
      </CardHeader>

      <CardBody className="space-y-4">
        <dl className="divide-y divide-hairline">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0 text-sm"
            >
              <dt className="shrink-0 text-xs font-medium text-ink-3">
                {item.label}
              </dt>
              <dd className="min-w-0 break-words text-right text-xs font-medium text-ink">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="space-y-2 border-t border-hairline pt-4">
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
            <p className="text-xs text-ink-3">Chưa chọn chủ đề nào.</p>
          )}
        </div>
      </CardBody>
    </Card>
  );
};
