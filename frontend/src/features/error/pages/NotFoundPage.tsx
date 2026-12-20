import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";
import { Badge, Button } from "@shared/components/ui";

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen min-h-dvh bg-[var(--bg-paper)] flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full space-y-6 animate-fade-up">
        <div className="relative flex flex-col items-center gap-3">
          <span
            aria-hidden="true"
            className="text-7xl sm:text-9xl font-bold text-[var(--bg-surface-3)] leading-none select-none tabular-nums tracking-tighter"
          >
            404
          </span>
          <Badge variant="primary" size="md">
            Không tìm thấy trang
          </Badge>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink-1)] tracking-tight">
            Trang này không tồn tại
          </h1>
          <p className="text-sm sm:text-base text-[var(--ink-2)] leading-relaxed">
            Đường dẫn bạn đang truy cập có thể đã thay đổi hoặc không còn tồn tại trong hệ thống Class Management.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            variant="outline"
            size="lg"
            onClick={() => navigate(-1)}
            leftIcon={<ArrowLeft size={16} aria-hidden="true" />}
          >
            Quay lại
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate("/")}
            leftIcon={<Home size={16} aria-hidden="true" />}
          >
            Về trang chủ
          </Button>
        </div>

        <div className="pt-8">
          <div className="h-px bg-[var(--rule)] max-w-[64px] mx-auto" />
          <p
            translate="no"
            className="mt-4 text-xs font-medium text-[var(--ink-3)]"
          >
            Class Management &copy; 2026
          </p>
        </div>
      </div>
    </div>
  );
};
