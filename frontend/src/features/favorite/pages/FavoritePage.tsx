import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
import { useFavorites } from "@/features/favorite/hooks/useFavorites";
import { useDocumentDetail } from "@/features/document/hooks/useDocumentDetail";
import { DocumentPreview } from "@/features/document/components/DocumentPreview";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { DocumentIcon } from "@shared/components/icons/DocumentIcon";
import { classDocumentsAPI } from "@/features/document/api";
import { useToastStore } from "@app/store";
import { ToastType } from "@shared/domain/enums";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  SearchInput,
  Tabs,
} from "@shared/components/ui";

const EXT_FILTERS = [
  { id: "all", label: "Tất cả" },
  { id: "pdf", label: "PDF" },
  { id: "doc", label: "Word" },
  { id: "ppt", label: "Slide" },
  { id: "other", label: "Khác" },
];

export const FavoritePage = () => {
  const navigate = useNavigate();
  const showToast = useToastStore((state) => state.showToast);
  const { favorites, isLoading: isListLoading, error, refresh } = useFavorites();

  const [selectedFileId, setSelectedFileId] = useState<string | number | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [extFilter, setExtFilter] = useState("all");

  const {
    fileDetail,
    isLoading: isDetailLoading,
    handleToggleLike,
  } = useDocumentDetail(selectedFileId);

  const filteredFavorites = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return favorites.filter((file) => {
      const ext = (file.fileExtension || "").toLowerCase().replace(".", "");
      if (extFilter === "pdf" && ext !== "pdf") return false;
      if (extFilter === "doc" && !ext.startsWith("doc")) return false;
      if (extFilter === "ppt" && !ext.startsWith("ppt")) return false;
      if (
        extFilter === "other" &&
        (ext === "pdf" || ext.startsWith("doc") || ext.startsWith("ppt"))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        (file.name || "").toLowerCase().includes(q) ||
        (file.uploader || "").toLowerCase().includes(q)
      );
    });
  }, [favorites, searchQuery, extFilter]);

  const handleBackToList = () => {
    setSelectedFileId(null);
    refresh();
  };

  const handleDownload = async () => {
    if (!fileDetail) return;
    try {
      const blob = await classDocumentsAPI.downloadFile(fileDetail.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileDetail.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast("Đã bắt đầu tải xuống tài liệu.", ToastType.SUCCESS);
    } catch (err) {
      console.error("Lỗi tải xuống tài liệu:", err);
      showToast("Không thể tải tài liệu về máy.", ToastType.ERROR);
    }
  };

  if (isListLoading && !selectedFileId) {
    return <LoadingState size="lg" label="Đang tải tài liệu đã lưu…" />;
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tài liệu đã lưu"
        description="Các tài liệu bạn đã đánh dấu yêu thích để truy cập nhanh."
        meta={
          favorites.length > 0 ? (
            <Badge variant="neutral" className="tabular-nums">
              {favorites.length} tài liệu
            </Badge>
          ) : undefined
        }
      />

      {error ? (
        <ErrorState message={error} onRetry={refresh} />
      ) : favorites.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Icons.Heart size={20} />}
            title="Chưa có tài liệu đã lưu"
            description="Nhấn biểu tượng trái tim trên bất kỳ tài liệu nào để lưu lại xem sau."
            action={
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate("/")}
              >
                Khám phá học liệu
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          {/* Filter Bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1 sm:max-w-sm">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Tìm trong tài liệu đã lưu…"
              />
            </div>

            <Tabs
              variant="segmented"
              items={EXT_FILTERS}
              value={extFilter}
              onChange={setExtFilter}
              ariaLabel="Lọc theo định dạng tài liệu đã lưu"
            />
          </div>

          {selectedFileId !== null ? (
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
              {/* Master list on desktop */}
              <Card className="hidden lg:col-span-4 lg:block">
                <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
                  <span className="text-xs font-medium text-ink-2">
                    Danh sách ({filteredFavorites.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleBackToList}
                    className="cursor-pointer text-xs font-medium text-accent-strong hover:underline"
                  >
                    Xem dạng bảng
                  </button>
                </div>
                <div className="custom-scrollbar max-h-[38rem] divide-y divide-hairline overflow-y-auto">
                  {filteredFavorites.map((file) => {
                    const isActive = String(file.id) === String(selectedFileId);
                    const ext = (file.fileExtension || "").replace(".", "").toUpperCase();
                    return (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => setSelectedFileId(file.id)}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-3 border-l-2 px-4 py-3 text-left transition-colors duration-fast",
                          isActive
                            ? "border-accent-strong bg-accent/5"
                            : "border-transparent hover:bg-surface-2/60",
                        )}
                      >
                        <div className="grid size-8 shrink-0 place-items-center rounded-md bg-surface-2">
                          <DocumentIcon extension={file.fileExtension || ""} size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "truncate text-sm",
                              isActive ? "font-semibold text-ink" : "font-medium text-ink",
                            )}
                          >
                            {file.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-ink-3">
                            {file.uploader || "Thành viên"}
                            {ext ? ` · ${ext}` : ""}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </Card>

              {/* Detail Preview Pane */}
              <div className="space-y-4 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2 lg:hidden">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleBackToList}
                    leftIcon={<Icons.ArrowLeft size={15} />}
                  >
                    Quay lại danh sách
                  </Button>
                </div>

                {isDetailLoading || !fileDetail ? (
                  <Card>
                    <LoadingState size="lg" label="Đang tải nội dung tài liệu…" />
                  </Card>
                ) : (
                  <div className="space-y-4">
                    <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-ink-3">Thao tác nhanh</p>
                        <p className="truncate text-sm font-medium text-ink">
                          {fileDetail.name}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleLike(fileDetail.id)}
                          leftIcon={
                            fileDetail.isLiked ? (
                              <Icons.HeartFilled size={15} className="text-danger-text" />
                            ) : (
                              <Icons.Heart size={15} />
                            )
                          }
                        >
                          {fileDetail.isLiked ? "Bỏ lưu" : "Lưu lại"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setIsViewerOpen(true)}
                          leftIcon={<Icons.ArrowsPointingOut size={15} />}
                        >
                          Toàn màn hình
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={handleDownload}
                          leftIcon={<Icons.Download size={15} />}
                        >
                          Tải xuống
                        </Button>
                      </div>
                    </Card>

                    <DocumentPreview
                      file={fileDetail}
                      onOpenFullScreen={() => setIsViewerOpen(true)}
                      onToggleLike={handleToggleLike}
                    />
                  </div>
                )}
              </div>
            </div>
          ) : filteredFavorites.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Icons.Search size={20} />}
                title="Không tìm thấy tài liệu phù hợp"
                description="Thử xóa từ khóa hoặc chuyển bộ lọc định dạng."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchQuery("");
                      setExtFilter("all");
                    }}
                  >
                    Đặt lại bộ lọc
                  </Button>
                }
              />
            </Card>
          ) : (
            <Card>
              <div className="cm-table-scroll">
                <table className="cm-table">
                  <thead>
                    <tr>
                      <th scope="col">Tài liệu</th>
                      <th scope="col" className="w-24">
                        Định dạng
                      </th>
                      <th scope="col" className="hidden w-44 md:table-cell">
                        Người đăng
                      </th>
                      <th scope="col" className="hidden w-36 sm:table-cell">
                        Ngày đăng
                      </th>
                      <th scope="col" data-align="end" className="w-24">
                        <span className="sr-only">Thao tác</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFavorites.map((file) => {
                      const ext = (file.fileExtension || "")
                        .replace(".", "")
                        .toUpperCase();
                      return (
                        <tr
                          key={file.id}
                          onClick={() => setSelectedFileId(file.id)}
                          className="cursor-pointer"
                        >
                          <td>
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="grid size-8 shrink-0 place-items-center rounded-md bg-surface-2">
                                <DocumentIcon
                                  extension={file.fileExtension || ""}
                                  size={18}
                                />
                              </div>
                              <span className="max-w-md truncate font-medium text-ink">
                                {file.name}
                              </span>
                            </div>
                          </td>
                          <td>
                            <Badge variant="neutral">{ext || "TỆP"}</Badge>
                          </td>
                          <td className="hidden text-ink-2 md:table-cell">
                            <span className="block max-w-40 truncate">
                              {file.uploader || "Thành viên"}
                            </span>
                          </td>
                          <td className="hidden text-ink-3 tabular-nums sm:table-cell">
                            {file.uploadDate || "—"}
                          </td>
                          <td data-align="end">
                            <Button
                              variant="outline"
                              size="xs"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedFileId(file.id);
                              }}
                            >
                              Mở
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}

      {fileDetail && (
        <DocumentViewerModal
          isOpen={isViewerOpen}
          onClose={() => setIsViewerOpen(false)}
          documentId={fileDetail.id}
          initialFile={fileDetail}
        />
      )}
    </div>
  );
};
