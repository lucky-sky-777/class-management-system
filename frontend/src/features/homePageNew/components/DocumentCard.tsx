import React from "react";
import { Badge, Icons, UICard, type Tone } from "@/components/lg";
import { DocumentIcon } from "@shared/components/icons/DocumentIcon";
import { Avatar } from "@shared/components/ui/Avatar";
import type { SearchDocument } from "@features/homePageNew/types";

export interface DocumentCardProps {
  document: SearchDocument;
  variant?: "binder" | "row";
  onClick?: (id: string | number) => void;
}

const getFileMeta = (ext: string): { label: string; tone: Tone } => {
  switch (ext) {
    case "pdf":
      return { label: "PDF", tone: "danger" };
    case "doc":
    case "docx":
      return { label: "Word", tone: "info" };
    case "ppt":
    case "pptx":
      return { label: "Slide", tone: "warning" };
    case "xls":
    case "xlsx":
      return { label: "Excel", tone: "success" };
    default:
      return { label: ext ? ext.toUpperCase() : "Tệp", tone: "neutral" };
  }
};

export const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  variant = "binder",
  onClick,
}) => {
  const ext = document.fileExtension?.toLowerCase() || "";
  const meta = getFileMeta(ext);

  if (variant === "binder") {
    return (
      <UICard
        as="article"
        className="group flex min-h-[12.5rem] cursor-pointer flex-col justify-between transition-colors hover:bg-ink/[0.02]"
      >
        <button
          type="button"
          onClick={() => onClick?.(document.id)}
          className="flex flex-1 flex-col justify-between text-left"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <Badge tone={meta.tone} dot={false}>
                {meta.label}
              </Badge>
              <Icons.ArrowUpRight
                size={16}
                className="text-ink-3 transition-colors group-hover:text-ink"
              />
            </div>

            <h3 className="line-clamp-3 text-ui-headline text-ink transition-colors group-hover:text-accent-strong">
              {document.title}
            </h3>
          </div>

          <div className="mt-4 flex flex-col gap-2 pt-3 border-t border-hairline">
            {document.category && (
              <div className="flex items-center gap-1.5 text-ui-subhead text-ink-2">
                <Icons.Folder size={14} className="shrink-0" />
                <span className="truncate">{document.category}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <Avatar name={document.author || "U"} size="xs" />
                <span className="truncate text-ui-subhead text-ink-2">
                  {document.author}
                </span>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 text-ui-subhead tabular-nums text-ink-2">
                <Icons.Download size={14} />
                {document.downloads}
              </span>
            </div>
          </div>
        </button>
      </UICard>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onClick?.(document.id)}
      className="group flex w-full items-center justify-between gap-4 px-card-ui py-3 text-left transition-colors hover:bg-ink/[0.025]"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="shrink-0">
          <DocumentIcon extension={ext} />
        </div>

        <div className="min-w-0 flex-1">
          <h4 className="truncate text-ui-headline text-ink transition-colors group-hover:text-accent-strong">
            {document.title}
          </h4>
          <p className="mt-0.5 truncate text-ui-subhead text-ink-2">
            {[document.category, document.author, document.date]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="max-sm:hidden">
          <Badge tone={meta.tone} dot={false}>
            {meta.label}
          </Badge>
        </span>

        <span className="inline-flex w-12 items-center justify-end gap-1 text-ui-subhead tabular-nums text-ink-2">
          <Icons.Download size={14} />
          {document.downloads}
        </span>

        <Icons.ChevronRight
          size={16}
          className="text-ink-3 transition-colors group-hover:text-ink max-sm:hidden"
        />
      </div>
    </button>
  );
};
