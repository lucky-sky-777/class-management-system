import React from "react";
import { Badge, Icons, UICard } from "@/components/lg";
import type { ProfileDocument } from "../types";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";

export const ProfileDocumentCard: React.FC<{
  doc: ProfileDocument;
  onClick?: () => void;
}> = ({ doc, onClick }) => {
  return (
    <UICard
      as="article"
      className="group flex cursor-pointer flex-col justify-between gap-3 transition-colors hover:bg-ink/[0.02]"
    >
      <button type="button" onClick={onClick} className="flex flex-1 flex-col gap-3 text-left">
        <div className="flex items-start justify-between gap-2">
          <div className="grid size-10 shrink-0 place-items-center rounded-ui-control bg-surface-2">
            <DocumentIcon extension={doc.extension} size={22} />
          </div>
          {doc.extension && (
            <Badge tone="neutral" dot={false}>
              {doc.extension.toUpperCase()}
            </Badge>
          )}
        </div>

        <div className="min-w-0">
          <h4
            className="line-clamp-1 text-ui-headline text-ink transition-colors group-hover:text-accent-strong"
            title={doc.name}
          >
            {doc.name}
          </h4>
          <p className="mt-0.5 line-clamp-2 text-ui-callout text-ink-2">
            {doc.description || "Chưa có mô tả"}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-hairline pt-2.5 text-ui-subhead tabular-nums text-ink-2">
          <span className="inline-flex items-center gap-1" title="Lượt xem">
            <Icons.Eye size={14} />
            {doc.views}
          </span>
          <span className="inline-flex items-center gap-1" title="Lượt tải xuống">
            <Icons.Download size={14} />
            {doc.downloads}
          </span>
          <span className="inline-flex items-center gap-1" title="Lượt đánh dấu">
            <Icons.Bookmark size={14} />
            {doc.likes}
          </span>
        </div>
      </button>
    </UICard>
  );
};
