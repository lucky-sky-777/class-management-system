import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  SearchField,
  SegmentedControl,
  Switch,
  UICard,
  UICardHeader,
} from "@/components/lg";
import { paths } from "@app/router/paths";
import { useToastStore } from "@app/store";
import { AUTH_STORAGE_KEY } from "@features/auth/types/keyStorage";
import { useTheme, type ThemePreference } from "@/hooks/useTheme";
import { cn } from "@/lib/cn";
import { clearQueryCache, getQueryCacheStats } from "@/lib/queryCache";
import { Icons } from "@shared/components/icons";
import {
  Badge,
  Button,
  ConfirmModal,
  EmptyState,
  PageHeader,
  Select,
} from "@shared/components/ui";
import { ToastType } from "@shared/domain/enums";
import { storage } from "@shared/storages";
import { formatDateTimePreview, formatDateTimeSetting } from "@/utils/dateFormat";
import {
  DEFAULT_SYSTEM_SETTINGS,
  clearPinnedClassIds,
  computeAccessibleAccent,
  isValidHexColor,
  loadPinnedClassIds,
  parseTokenExpiryMs,
  sanitizeSystemSettings,
  subscribePinnedClassIds,
  useSystemSettings,
  type AccentColor,
  type DateFormatOption,
  type DefaultClassSort,
  type DefaultLandingRoute,
  type FontScale,
  type PageSizeOption,
  type SystemSettings,
  type TableDensity,
  type TimeFormatOption,
  type ToastDurationSec,
} from "../systemSettings";

type SettingsSectionId =
  | "all"
  | "appearance"
  | "navigation"
  | "format"
  | "data_security";

const SECTION_ITEMS: Array<{
  id: Exclude<SettingsSectionId, "all">;
  label: string;
  description: string;
}> = [
  {
    id: "appearance",
    label: "Giao diện & Trợ năng",
    description: "Chủ đề sáng/tối, màu nhấn, cỡ chữ, mật độ bảng và chuyển động",
  },
  {
    id: "navigation",
    label: "Điều hướng & Danh sách",
    description: "Trang mặc định, số lượng điều hướng, phím tắt và phân trang",
  },
  {
    id: "format",
    label: "Định dạng ngày giờ",
    description: "Chuẩn hiển thị ngày và định dạng đồng hồ 24h hoặc 12h",
  },
  {
    id: "data_security",
    label: "Thông báo & Bộ nhớ đệm",
    description: "Thời gian toast, tạm dừng khi ẩn tab, cache, sao lưu JSON & phiên",
  },
];

const ACCENT_OPTIONS: Array<{
  value: AccentColor;
  label: string;
}> = [
  { value: "cobalt", label: "Cobalt" },
  { value: "teal", label: "Ngọc" },
  { value: "indigo", label: "Tím chàm" },
  { value: "slate", label: "Đơn sắc" },
  { value: "custom", label: "Tùy chọn" },
];

const SECTION_KEYWORDS: Record<Exclude<SettingsSectionId, "all">, string> = {
  appearance:
    "giao dien sang toi he thong theme dark mode light mau nhan accent tuy chon hex color picker co chu font mat do bang density tuong phan contrast giam chuyen dong motion bo cuc the compact sidebar",
  navigation:
    "dieu huong danh sach trang mac dinh huy hieu dem so luong phim tat ctrl k cmd k command palette phan trang sap xep nhom hoc",
  format:
    "dinh dang ngay gio date time format viet nam iso 24h 12h am pm dong ho xem truoc",
  data_security:
    "thong bao toast bo nho dem cache lam moi xoa ghim pinned sao luu xuat nhap json khoi phuc mac dinh reset phien dang nhap jwt token dang xuat polling tab an",
};

function matchesQuery(
  query: string,
  sectionId: Exclude<SettingsSectionId, "all">,
  text: string,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return text.toLowerCase().includes(q) || SECTION_KEYWORDS[sectionId].includes(q);
}

function SettingRow({
  title,
  description,
  control,
  children,
}: {
  title: string;
  description?: string;
  control?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-t border-hairline px-card-ui py-3.5 first:border-t-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="text-ui-headline text-ink">{title}</div>
        {description && (
          <p className="text-ui-callout text-ink-2">{description}</p>
        )}
        {children}
      </div>
      {control && <div className="shrink-0">{control}</div>}
    </div>
  );
}

export function SettingsPage() {
  const navigate = useNavigate();
  const { settings, updateSettings, replaceSettings, resetSettings } =
    useSystemSettings();
  const { preference, theme, setTheme } = useTheme();
  const showToast = useToastStore((state) => state.showToast);

  const [activeSection, setActiveSection] = useState<SettingsSectionId>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [cacheStats, setCacheStats] = useState(() => getQueryCacheStats());
  const [pinnedCount, setPinnedCount] = useState(() => loadPinnedClassIds().size);
  const [tokenExpiryMs, setTokenExpiryMs] = useState<number | null>(() =>
    parseTokenExpiryMs(
      typeof window !== "undefined"
        ? storage.get<string>(AUTH_STORAGE_KEY.TOKEN)
        : null,
    ),
  );
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmClearPinsOpen, setConfirmClearPinsOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState<string | null>(null);
  const [hexError, setHexError] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [previewDate] = useState(() => new Date());

  const displayedHex = hexDraft ?? settings.customAccentHex;

  useEffect(() => {
    return subscribePinnedClassIds(() => {
      setPinnedCount(loadPinnedClassIds().size);
    });
  }, []);

  const derivedAccent = useMemo(
    () => computeAccessibleAccent(settings.customAccentHex, theme),
    [settings.customAccentHex, theme],
  );

  const preview = useMemo(
    () =>
      formatDateTimePreview(
        previewDate,
        settings.dateFormat,
        settings.timeFormat,
      ),
    [previewDate, settings.dateFormat, settings.timeFormat],
  );

  const handlePatch = (patch: Partial<SystemSettings>, message?: string) => {
    updateSettings(patch);
    showToast(message ?? "Đã lưu cài đặt hệ thống.", ToastType.INFO);
  };

  const handleThemeChange = (next: ThemePreference) => {
    setTheme(next);
    showToast("Đã cập nhật chủ đề giao diện.", ToastType.INFO);
  };

  const handleHexInputChange = (raw: string) => {
    const normalized = raw.startsWith("#") ? raw : `#${raw}`;
    setHexDraft(normalized);
    if (isValidHexColor(normalized)) {
      setHexError(null);
      updateSettings({
        accentColor: "custom",
        customAccentHex: normalized.toUpperCase(),
      });
    } else {
      setHexError("Nhập mã màu hợp lệ gồm 6 ký tự hex (ví dụ 2563EB).");
    }
  };

  const handleClearCache = () => {
    clearQueryCache();
    setCacheStats(getQueryCacheStats());
    showToast("Đã xóa toàn bộ bộ nhớ đệm dữ liệu.", ToastType.SUCCESS);
  };

  const handleClearPins = () => {
    clearPinnedClassIds();
    setPinnedCount(0);
    setConfirmClearPinsOpen(false);
    showToast("Đã bỏ ghim tất cả nhóm học.", ToastType.SUCCESS);
  };

  const handleExportSettings = () => {
    const payload = {
      app: "iClass",
      exportedAt: new Date().toISOString(),
      themePreference: preference,
      settings,
      pinnedClassIds: [...loadPinnedClassIds()],
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "iclass-settings.json";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Đã xuất tệp sao lưu cấu hình.", ToastType.SUCCESS);
  };

  const handleImportSettings = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        themePreference?: unknown;
        settings?: unknown;
      };
      const sanitized = sanitizeSystemSettings(parsed.settings ?? parsed);
      replaceSettings(sanitized);
      if (
        parsed.themePreference === "light" ||
        parsed.themePreference === "dark" ||
        parsed.themePreference === "system"
      ) {
        setTheme(parsed.themePreference);
      }
      setHexDraft(null);
      setHexError(null);
      showToast("Đã nhập cấu hình hệ thống thành công.", ToastType.SUCCESS);
    } catch {
      showToast("Tệp JSON cấu hình không hợp lệ.", ToastType.ERROR);
    }
  };

  const handleResetAll = () => {
    resetSettings();
    setTheme("system");
    setHexDraft(null);
    setHexError(null);
    setConfirmResetOpen(false);
    showToast("Đã khôi phục toàn bộ cài đặt mặc định.", ToastType.SUCCESS);
  };

  const refreshTokenReadout = () => {
    setTokenExpiryMs(
      parseTokenExpiryMs(storage.get<string>(AUTH_STORAGE_KEY.TOKEN)),
    );
    setCacheStats(getQueryCacheStats());
    showToast("Đã cập nhật trạng thái phiên và bộ nhớ đệm.", ToastType.INFO);
  };

  const showSection = (id: Exclude<SettingsSectionId, "all">) => {
    if (activeSection !== "all" && activeSection !== id) return false;
    const item = SECTION_ITEMS.find((s) => s.id === id);
    return matchesQuery(
      searchQuery,
      id,
      `${item?.label ?? ""} ${item?.description ?? ""}`,
    );
  };

  const visibleCount = SECTION_ITEMS.filter((s) => showSection(s.id)).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cài đặt hệ thống"
        description="Tùy chỉnh giao diện Liquid Glass, trợ năng, điều hướng, định dạng ngày giờ và bộ nhớ đệm cục bộ."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Icons.ArrowLeft size={15} />}
              onClick={() => navigate(paths.home)}
            >
              Trang chủ
            </Button>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Icons.Refresh size={15} />}
              onClick={() => setConfirmResetOpen(true)}
            >
              Khôi phục mặc định
            </Button>
          </div>
        }
      />

      {/* Search & Filter Row */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-sm">
          <SearchField
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Tìm cài đặt…"
          />
        </div>
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            { id: "all" as const, label: "Tất cả" },
            ...SECTION_ITEMS.map((s) => ({ id: s.id, label: s.label })),
          ].map((tab) => {
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={cn(
                  "lg-press shrink-0 cursor-pointer whitespace-nowrap rounded-pill px-3 py-1.5 text-ui-callout font-medium transition-colors duration-fast",
                  active
                    ? "bg-accent-fill text-accent-ink"
                    : "border border-hairline bg-surface text-ink-2 hover:bg-ink/[0.04] hover:text-ink",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {visibleCount === 0 ? (
        <UICard>
          <EmptyState
            icon={<Icons.Search size={20} />}
            title="Không tìm thấy cài đặt phù hợp"
            description="Thử nhập từ khóa khác hoặc chọn tab “Tất cả”."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setActiveSection("all");
                }}
              >
                Xóa bộ lọc
              </Button>
            }
          />
        </UICard>
      ) : (
        <div className="space-y-5">
          {showSection("appearance") && (
            <UICard padded={false}>
              <div className="px-card-ui pt-card-ui pb-3">
                <UICardHeader
                  title="Giao diện & Trợ năng"
                  caption="Chủ đề màu sắc, độ tương phản chuẩn WCAG AA, tỷ lệ chữ và chuyển động."
                />
              </div>

              <SettingRow
                title="Chủ đề màu sắc"
                description="Tự động đồng bộ theo hệ điều hành hoặc cố định giao diện Sáng / Tối."
                control={
                  <SegmentedControl<ThemePreference>
                    value={preference}
                    onChange={handleThemeChange}
                    aria-label="Chọn chủ đề màu sắc"
                    options={[
                      { value: "system", label: "Hệ thống" },
                      { value: "light", label: "Sáng" },
                      { value: "dark", label: "Tối" },
                    ]}
                  />
                }
              />

              <SettingRow
                title="Bảng màu nhấn"
                description="Một màu nhấn duy nhất giữ độ tương phản cao trên toàn bộ thanh điều khiển và nút chính."
                control={
                  <div className="flex flex-wrap items-center gap-1.5">
                    {ACCENT_OPTIONS.map((opt) => {
                      const active = settings.accentColor === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            handlePatch(
                              { accentColor: opt.value },
                              `Đã chuyển màu nhấn sang ${opt.label}.`,
                            )
                          }
                          className={cn(
                            "lg-press cursor-pointer rounded-ui-control border px-2.5 py-1 text-ui-callout font-medium transition-colors duration-fast",
                            active
                              ? "border-accent-strong bg-accent/[0.12] text-accent-strong"
                              : "border-hairline bg-surface text-ink-2 hover:bg-ink/[0.04] hover:text-ink",
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                }
              >
                {settings.accentColor === "custom" && (
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <input
                      type="color"
                      value={
                        isValidHexColor(settings.customAccentHex)
                          ? settings.customAccentHex
                          : DEFAULT_SYSTEM_SETTINGS.customAccentHex
                      }
                      onChange={(e) => handleHexInputChange(e.target.value)}
                      aria-label="Chọn màu nhấn tùy chỉnh"
                      className="size-9 cursor-pointer rounded-ui-control border border-hairline-strong bg-surface p-0.5"
                    />
                    <input
                      type="text"
                      value={displayedHex}
                      onChange={(e) => handleHexInputChange(e.target.value)}
                      placeholder="Mã màu hex"
                      aria-label="Mã màu hex"
                      className="h-9 w-28 rounded-ui-control border border-hairline-strong bg-surface px-2.5 font-mono text-ui-callout text-ink focus:outline-none focus:ring-2 focus:ring-accent-strong"
                    />
                    <Badge
                      variant={
                        derivedAccent.strongContrast >= 4.5 ? "success" : "warning"
                      }
                    >
                      Tương phản {derivedAccent.strongContrast.toFixed(2)}:1
                    </Badge>
                    {hexError && (
                      <span className="text-ui-caption text-danger-text">
                        {hexError}
                      </span>
                    )}
                  </div>
                )}
              </SettingRow>

              <SettingRow
                title="Cỡ chữ giao diện"
                description="Điều chỉnh thang chữ product trên toàn bộ bảng, thẻ và biểu mẫu."
                control={
                  <SegmentedControl<FontScale>
                    value={settings.fontScale}
                    onChange={(next) =>
                      handlePatch({ fontScale: next }, "Đã cập nhật cỡ chữ.")
                    }
                    aria-label="Chọn cỡ chữ giao diện"
                    options={[
                      { value: "sm", label: "Nhỏ" },
                      { value: "md", label: "Mặc định" },
                      { value: "lg", label: "Lớn" },
                    ]}
                  />
                }
              />

              <SettingRow
                title="Mật độ bảng dữ liệu"
                description="Tối ưu khoảng cách dòng khi xem danh sách tài liệu hoặc thành viên."
                control={
                  <SegmentedControl<TableDensity>
                    value={settings.tableDensity}
                    onChange={(next) =>
                      handlePatch({ tableDensity: next }, "Đã cập nhật mật độ bảng.")
                    }
                    aria-label="Chọn mật độ bảng"
                    options={[
                      { value: "compact", label: "Gọn" },
                      { value: "default", label: "Mặc định" },
                      { value: "comfy", label: "Rộng" },
                    ]}
                  />
                }
              />

              <div className="border-t border-hairline px-card-ui py-3.5">
                <Switch
                  checked={settings.highContrast}
                  onChange={(checked) => handlePatch({ highContrast: checked })}
                  label="Tăng cường độ tương phản"
                  description="Làm đậm đường viền mảnh và chữ phụ giúp đọc rõ hơn dưới ánh sáng mạnh."
                />
              </div>

              <div className="border-t border-hairline px-card-ui py-3.5">
                <Switch
                  checked={settings.reduceMotion}
                  onChange={(checked) => handlePatch({ reduceMotion: checked })}
                  label="Giảm chuyển động"
                  description="Tắt hiệu ứng cuộn quán tính và rút ngắn mọi chuyển cảnh giao diện."
                />
              </div>

              <div className="border-t border-hairline px-card-ui py-3.5">
                <Switch
                  checked={settings.compactCards}
                  onChange={(checked) => handlePatch({ compactCards: checked })}
                  label="Hiển thị thẻ gọn mặc định"
                  description="Dùng chế độ lưới nhỏ gọn khi mở danh sách nhóm học."
                />
              </div>

              <div className="border-t border-hairline px-card-ui py-3.5">
                <Switch
                  checked={settings.sidebarDefaultOpen}
                  onChange={(checked) =>
                    handlePatch({ sidebarDefaultOpen: checked })
                  }
                  label="Mở thanh điều hướng mặc định"
                  description="Mở rộng sidebar trên màn hình lớn khi khởi động ứng dụng."
                />
              </div>
            </UICard>
          )}

          {showSection("navigation") && (
            <UICard padded={false}>
              <div className="px-card-ui pt-card-ui pb-3">
                <UICardHeader
                  title="Điều hướng & Danh sách"
                  caption="Cấu hình trang khởi đầu, phím tắt tìm kiếm nhanh và phân trang mặc định."
                />
              </div>

              <SettingRow
                title="Trang khởi đầu mặc định"
                description="Đường dẫn ưu tiên khi đăng nhập thành công."
                control={
                  <div className="w-48">
                    <Select
                      value={settings.defaultLandingRoute}
                      onChange={(e) =>
                        handlePatch({
                          defaultLandingRoute: e.target
                            .value as DefaultLandingRoute,
                        })
                      }
                      aria-label="Trang khởi đầu mặc định"
                    >
                      <option value="/">Trang chủ</option>
                      <option value="/documents">Tài liệu</option>
                      <option value="/classes">Nhóm học</option>
                      <option value="/favorites">Đã lưu</option>
                      <option value="/friends">Cộng đồng</option>
                    </Select>
                  </div>
                }
              />

              <SettingRow
                title="Số mục mỗi trang mặc định"
                description="Áp dụng cho phân trang danh sách nhóm học."
                control={
                  <SegmentedControl<string>
                    value={String(settings.defaultPageSize)}
                    onChange={(next) =>
                      handlePatch({
                        defaultPageSize: Number(next) as PageSizeOption,
                      })
                    }
                    aria-label="Số mục mỗi trang mặc định"
                    options={[
                      { value: "10", label: "10" },
                      { value: "20", label: "20" },
                      { value: "50", label: "50" },
                    ]}
                  />
                }
              />

              <SettingRow
                title="Sắp xếp nhóm học mặc định"
                description="Thứ tự hiển thị nhóm học sau các nhóm đã ghim."
                control={
                  <div className="w-48">
                    <Select
                      value={settings.defaultClassSort}
                      onChange={(e) =>
                        handlePatch({
                          defaultClassSort: e.target.value as DefaultClassSort,
                        })
                      }
                      aria-label="Sắp xếp nhóm học mặc định"
                    >
                      <option value="name">Theo tên (A–Z)</option>
                      <option value="code">Theo mã nhóm</option>
                      <option value="status">Theo trạng thái</option>
                    </Select>
                  </div>
                }
              />

              <div className="border-t border-hairline px-card-ui py-3.5">
                <Switch
                  checked={settings.showNavCounts}
                  onChange={(checked) =>
                    handlePatch({ showNavCounts: checked })
                  }
                  label="Hiển thị số lượng trên điều hướng"
                  description="Hiện số nhóm đã tham gia ngay cạnh mục Nhóm học trên sidebar."
                />
              </div>

              <div className="border-t border-hairline px-card-ui py-3.5">
                <Switch
                  checked={settings.enableCommandPaletteShortcut}
                  onChange={(checked) =>
                    handlePatch({ enableCommandPaletteShortcut: checked })
                  }
                  label="Bật phím tắt Ctrl/Cmd + K"
                  description="Mở nhanh bảng tìm kiếm và điều hướng bằng bàn phím."
                />
              </div>
            </UICard>
          )}

          {showSection("format") && (
            <UICard padded={false}>
              <div className="px-card-ui pt-card-ui pb-3">
                <UICardHeader
                  title="Định dạng ngày giờ"
                  caption="Áp dụng thống nhất cho mọi nhãn thời gian trong ứng dụng."
                />
              </div>

              <SettingRow
                title="Định dạng ngày"
                description="Xem trước theo cấu hình hiện tại."
                control={
                  <div className="w-48">
                    <Select
                      value={settings.dateFormat}
                      onChange={(e) =>
                        handlePatch({
                          dateFormat: e.target.value as DateFormatOption,
                        })
                      }
                      aria-label="Chọn định dạng ngày"
                    >
                      <option value="dd/MM/yyyy">dd/MM/yyyy</option>
                      <option value="MM/dd/yyyy">MM/dd/yyyy</option>
                      <option value="yyyy-MM-dd">yyyy-MM-dd</option>
                    </Select>
                  </div>
                }
              />

              <SettingRow
                title="Định dạng giờ"
                description="Chọn đồng hồ 24 giờ hoặc 12 giờ (AM/PM)."
                control={
                  <SegmentedControl<TimeFormatOption>
                    value={settings.timeFormat}
                    onChange={(next) => handlePatch({ timeFormat: next })}
                    aria-label="Chọn định dạng giờ"
                    options={[
                      { value: "24h", label: "24 giờ" },
                      { value: "12h", label: "12 giờ" },
                    ]}
                  />
                }
              />

              <SettingRow
                title="Xem trước hiển thị"
                description={`Ngày: ${preview.date} · Ngày & giờ: ${preview.dateTime}`}
                control={<Badge variant="neutral">{preview.dateTime}</Badge>}
              />
            </UICard>
          )}

          {showSection("data_security") && (
            <UICard padded={false}>
              <div className="px-card-ui pt-card-ui pb-3">
                <UICardHeader
                  title="Thông báo & Bộ nhớ đệm"
                  caption="Tối ưu hiệu năng mạng, quản lý cache trong bộ nhớ và sao lưu cấu hình JSON."
                />
              </div>

              <SettingRow
                title="Thời gian hiển thị thông báo (Toast)"
                description="Chọn 0 để giữ thông báo cho tới khi bạn đóng thủ công."
                control={
                  <SegmentedControl<string>
                    value={String(settings.toastDurationSec)}
                    onChange={(next) =>
                      handlePatch({
                        toastDurationSec: Number(next) as ToastDurationSec,
                      })
                    }
                    aria-label="Thời gian hiển thị toast"
                    options={[
                      { value: "0", label: "Giữ" },
                      { value: "3", label: "3s" },
                      { value: "5", label: "5s" },
                      { value: "8", label: "8s" },
                    ]}
                  />
                }
              />

              <div className="border-t border-hairline px-card-ui py-3.5">
                <Switch
                  checked={settings.pausePollingWhenHidden}
                  onChange={(checked) =>
                    handlePatch({ pausePollingWhenHidden: checked })
                  }
                  label="Tạm dừng làm mới khi ẩn tab"
                  description="Giảm yêu cầu nền khi bạn chuyển sang cửa sổ hoặc tab khác."
                />
              </div>

              <SettingRow
                title="Bộ nhớ đệm truy vấn (Query Cache)"
                description={`Đang lưu ${cacheStats.entries} mục đệm · ${cacheStats.inFlight} yêu cầu đang chạy.`}
                control={
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={refreshTokenReadout}
                    >
                      Cập nhật
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleClearCache}
                    >
                      Xóa bộ nhớ đệm
                    </Button>
                  </div>
                }
              />

              <SettingRow
                title="Nhóm học đã ghim"
                description={`Hiện đang ghim ${pinnedCount} nhóm học lên đầu danh sách.`}
                control={
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pinnedCount === 0}
                    onClick={() => setConfirmClearPinsOpen(true)}
                  >
                    Bỏ ghim tất cả
                  </Button>
                }
              />

              <SettingRow
                title="Sao lưu & Khôi phục cấu hình"
                description="Xuất hoặc nhập tệp JSON chứa toàn bộ tùy chọn giao diện iClass."
                control={
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Icons.Download size={14} />}
                      onClick={handleExportSettings}
                    >
                      Xuất JSON
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Icons.Upload size={14} />}
                      onClick={() => importInputRef.current?.click()}
                    >
                      Nhập JSON
                    </Button>
                    <input
                      ref={importInputRef}
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={handleImportSettings}
                    />
                  </div>
                }
              />

              <SettingRow
                title="Hạn phiên đăng nhập hiện tại"
                description={
                  tokenExpiryMs
                    ? `Access token hết hạn lúc ${formatDateTimeSetting(tokenExpiryMs)}.`
                    : "Chưa phát hiện hạn JWT trong bộ nhớ trình duyệt."
                }
                control={
                  <Badge variant={tokenExpiryMs ? "success" : "neutral"}>
                    {tokenExpiryMs ? "Đang hoạt động" : "Không xác định"}
                  </Badge>
                }
              />
            </UICard>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={handleResetAll}
        title="Khôi phục cài đặt mặc định"
        description="Tất cả tùy chọn giao diện, màu nhấn, mật độ bảng và định dạng ngày giờ sẽ trở về mặc định ban đầu."
        confirmText="Khôi phục"
        variant="danger"
      />

      <ConfirmModal
        isOpen={confirmClearPinsOpen}
        onClose={() => setConfirmClearPinsOpen(false)}
        onConfirm={handleClearPins}
        title="Bỏ ghim tất cả nhóm học"
        description="Danh sách nhóm học sẽ quay lại thứ tự sắp xếp mặc định."
        confirmText="Bỏ ghim"
        variant="warning"
      />
    </div>
  );
}

export default SettingsPage;
