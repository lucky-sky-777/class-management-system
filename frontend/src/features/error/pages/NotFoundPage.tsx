import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UICard } from "@/components/lg";
import { paths } from "@app/router/paths";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/cn";
import { Icons } from "@shared/components/icons";
import { Badge, Button, type BadgeVariant } from "@shared/components/ui";

export type RouteStatusKind = "not_found" | "forbidden" | "error";

export interface RouteStatusViewProps {
  kind: RouteStatusKind;
  code?: string;
  title?: string;
  description?: string;
  path?: string;
  hint?: ReactNode;
  actions?: ReactNode;
  layout?: "page" | "embedded";
  className?: string;
}

const STATUS_CONFIG: Record<
  RouteStatusKind,
  {
    code: string;
    icon: "search" | "lock" | "error";
    badgeVariant: BadgeVariant;
    badgeLabel: string;
    iconBoxClass: string;
    title: string;
    description: string;
  }
> = {
  not_found: {
    code: "404",
    icon: "search",
    badgeVariant: "neutral",
    badgeLabel: "Không tìm thấy",
    iconBoxClass: "bg-ink/[0.06] text-ink-2",
    title: "Không tìm thấy trang",
    description:
      "Đường dẫn bạn truy cập không tồn tại, đã bị xóa hoặc đã được di chuyển.",
  },
  forbidden: {
    code: "403",
    icon: "lock",
    badgeVariant: "warning",
    badgeLabel: "Không có quyền",
    iconBoxClass: "bg-warning/[0.14] text-warning-text",
    title: "Bạn không có quyền truy cập",
    description:
      "Tài khoản hiện tại không đủ quyền để xem hoặc thao tác tại trang này.",
  },
  error: {
    code: "Lỗi",
    icon: "error",
    badgeVariant: "danger",
    badgeLabel: "Không thể tải",
    iconBoxClass: "bg-danger/[0.12] text-danger-text",
    title: "Không thể tải trang",
    description:
      "Đã xảy ra sự cố khi tải dữ liệu cho đường dẫn này. Vui lòng thử lại sau.",
  },
};

export function RouteStatusView({
  kind,
  code,
  title,
  description,
  path,
  hint,
  actions,
  layout = "page",
  className,
}: RouteStatusViewProps) {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const config = STATUS_CONFIG[kind];

  const resolvedCode = code ?? config.code;
  const resolvedTitle = title ?? config.title;
  const resolvedDescription = description ?? config.description;

  const StatusIcon =
    config.icon === "lock"
      ? Icons.Lock
      : config.icon === "error"
        ? Icons.Error
        : Icons.Search;

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(paths.home);
    }
  };

  const defaultActions = (
    <>
      <Button
        variant="outline"
        leftIcon={<Icons.ArrowLeft size={16} />}
        onClick={handleGoBack}
      >
        Quay lại
      </Button>
      <Button
        variant="primary"
        leftIcon={<Icons.Home size={16} />}
        onClick={() => navigate(paths.home)}
      >
        Về trang chủ
      </Button>
    </>
  );

  const Heading = layout === "page" ? "h1" : "h2";

  const content = (
    <div
      className={cn(
        "mx-auto flex max-w-lg flex-col items-center text-center",
        layout === "embedded" ? "px-4 py-10" : "py-4",
      )}
    >
      <div
        className={cn(
          "mb-4 flex size-14 items-center justify-center rounded-pill",
          config.iconBoxClass,
        )}
      >
        <StatusIcon size={26} />
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <span className="font-mono text-ui-title-3 font-semibold tabular-nums text-ink-2">
          {resolvedCode}
        </span>
        <Badge variant={config.badgeVariant}>{config.badgeLabel}</Badge>
      </div>

      <Heading
        className={cn(
          "text-ink",
          layout === "page" ? "text-ui-title-1" : "text-ui-title-2",
        )}
      >
        {resolvedTitle}
      </Heading>

      <p className="mt-2 max-w-md text-ui-body leading-relaxed text-ink-2">
        {resolvedDescription}
      </p>

      {path && (
        <div className="mt-4 max-w-full break-all rounded-ui-control border border-hairline bg-canvas-subtle px-3 py-1.5 font-mono text-ui-caption text-ink-2">
          {path}
        </div>
      )}

      {hint && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-ui-callout text-ink-2">
          {hint}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        {actions ?? defaultActions}
      </div>
    </div>
  );

  if (layout === "embedded") {
    return (
      <UICard className={cn("w-full", className)}>
        {content}
      </UICard>
    );
  }

  return (
    <div
      className={cn(
        "lg-root flex min-h-dvh flex-col bg-canvas-subtle text-ink",
        className,
      )}
      data-density="product"
    >
      <header className="flex h-toolbar shrink-0 items-center justify-between border-b border-hairline bg-surface px-app">
        <button
          type="button"
          onClick={() => navigate(paths.home)}
          className="flex min-w-0 cursor-pointer items-center gap-2 rounded-ui-control px-1.5 py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-ui-control bg-accent-fill text-accent-ink">
            <Icons.AcademicCap size={16} />
          </span>
          <span
            className="truncate text-ui-title-3 font-semibold text-ink"
            translate="no"
          >
            iClass
          </span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"
          }
          className="lg-press lg-hit inline-flex size-8 cursor-pointer items-center justify-center rounded-pill border border-hairline-strong bg-surface text-ink-2 transition-colors hover:bg-ink/[0.05] hover:text-ink"
        >
          {isDark ? <Icons.Sun size={16} /> : <Icons.Moon size={16} />}
        </button>
      </header>

      <main className="flex flex-1 items-center justify-center p-app">
        <UICard className="w-full max-w-lg shadow-elev-1">{content}</UICard>
      </main>
    </div>
  );
}

export function NotFoundPage() {
  const location = useLocation();
  return (
    <RouteStatusView
      kind="not_found"
      layout="page"
      path={`${location.pathname}${location.search}`}
    />
  );
}
