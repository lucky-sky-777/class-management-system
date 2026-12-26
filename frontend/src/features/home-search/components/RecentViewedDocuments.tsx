import { useId } from "react";
import { Link } from "react-router-dom";
import { paths } from "@app/router/paths";
import { DocumentIcon, Icons } from "@shared/components/icons";
import { Button, Card, Skeleton } from "@shared/components/ui";
import { formatViewedAt } from "../formatViewedAt";
import type { RecentViewedDocument } from "../types";

interface RecentViewedDocumentsProps {
  documents: RecentViewedDocument[];
  isLoading: boolean;
  error: string | null;
  onSelectDocument: (doc: RecentViewedDocument) => void;
  onRetry: () => void;
}

export function RecentViewedDocuments({
  documents,
  isLoading,
  error,
  onSelectDocument,
  onRetry,
}: RecentViewedDocumentsProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="w-full space-y-3">
      <div className="flex items-center justify-between gap-2 px-1">
        <h2
          id={headingId}
          className="flex items-center gap-1.5 text-ui-subhead text-ink-2"
        >
          <Icons.Clock size={15} className="shrink-0 text-ink-3" />
          <span>Đã xem gần đây</span>
        </h2>
        <Link
          to={paths.documents}
          className="rounded-ui-control px-1.5 py-0.5 text-ui-caption font-medium text-ink-2 transition-colors duration-fast hover:text-accent-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
        >
          Thư viện tài liệu
        </Link>
      </div>

      {isLoading && documents.length === 0 ? (
        <div role="status">
          <span className="sr-only">Đang tải tài liệu đã xem gần đây…</span>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex min-h-16 items-center gap-3 rounded-ui-card border border-hairline bg-surface p-3"
              >
                <Skeleton className="size-9 shrink-0 rounded-ui-control" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : !isLoading && error && documents.length === 0 ? (
        <Card className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center">
          <p className="text-ui-callout text-ink-2">{error}</p>
          <Button variant="outline" size="xs" onClick={onRetry}>
            Thử lại
          </Button>
        </Card>
      ) : !isLoading && !error && documents.length === 0 ? (
        <Card className="flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-ui-control border border-hairline bg-canvas-subtle text-ink-3">
              <Icons.Clock size={18} />
            </span>
            <div className="min-w-0">
              <p className="text-ui-headline text-ink">
                Chưa có tài liệu đã xem gần đây
              </p>
              <p className="mt-0.5 text-ui-caption text-ink-2">
                Các tài liệu bạn mở sẽ xuất hiện tại đây để truy cập lại nhanh.
              </p>
            </div>
          </div>
          <Link
            to={paths.documents}
            className="inline-flex h-8 shrink-0 items-center justify-center rounded-ui-control border border-hairline-strong bg-surface px-3 text-ui-caption font-medium text-ink transition-colors duration-fast hover:bg-canvas-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
          >
            Khám phá tài liệu
          </Link>
        </Card>
      ) : (
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {documents.map((doc) => {
            const viewedLabel = formatViewedAt(doc.viewedAt);
            const contextLabel = doc.className || doc.author;

            return (
              <li key={doc.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectDocument(doc)}
                  className="group flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-ui-card border border-hairline bg-surface p-3 text-left transition-colors duration-fast hover:border-hairline-strong hover:bg-canvas-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-ui-control border border-hairline bg-canvas-subtle">
                    <DocumentIcon extension={doc.fileExtension} size={20} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span
                      title={doc.title}
                      className="block truncate text-ui-headline text-ink transition-colors duration-fast group-hover:text-accent-strong"
                    >
                      {doc.title}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-ui-caption text-ink-2">
                      <span className="truncate">{contextLabel}</span>
                      {viewedLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="shrink-0 tabular-nums text-ink-3">
                            {viewedLabel}
                          </span>
                        </>
                      )}
                    </span>
                  </span>

                  <Icons.ArrowUpRight
                    size={15}
                    className="shrink-0 text-ink-3 transition-colors duration-fast group-hover:text-accent-strong"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
