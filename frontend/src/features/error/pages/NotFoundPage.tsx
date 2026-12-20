import React from "react";
import { useNavigate } from "react-router-dom";
import { Button, EmptyState, Icons, UICard } from "@/components/lg";

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-dvh items-center justify-center px-app py-8">
      <UICard className="w-full max-w-[28rem]">
        <EmptyState
          icon={<Icons.Warning size={22} />}
          title="404 — Trang này không tồn tại"
          body="Đường dẫn bạn đang truy cập đã bị thay đổi hoặc không còn tồn tại trong hệ thống."
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button type="button" variant="secondary" size="ui" onClick={() => navigate(-1)}>
                <Icons.ArrowLeft size={16} />
                Quay lại
              </Button>
              <Button type="button" variant="accent" size="ui" onClick={() => navigate("/")}>
                <Icons.Home size={16} />
                Trang chủ
              </Button>
            </div>
          }
        />
      </UICard>
    </div>
  );
};
