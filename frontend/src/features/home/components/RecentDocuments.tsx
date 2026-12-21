import { useNavigate } from "react-router-dom";
import { Users, Loader2 } from "lucide-react";
import { useRecentDocuments } from "@features/home/hooks/useRecentDocuments";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";

export const RecentDocuments = () => {
  const navigate = useNavigate();
  const { documents, isLoading } = useRecentDocuments();

  return (
    <div className="lg:col-span-1">
      <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--ink-1)] mb-3">
        Tài liệu mới từ nhóm
      </h2>

      <div className="flex flex-col gap-2.5">
        {isLoading ? (
          <div className="py-8 flex justify-center items-center">
            <Loader2
              className="animate-spin text-[var(--ink-3)]"
              size={20}
              aria-hidden="true"
            />
          </div>
        ) : null}

        {!isLoading
          ? documents.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => navigate(`/documents/${doc.id}`)}
                className="w-full text-left bg-[var(--bg-surface)] border border-[var(--rule)] hover:border-[var(--rule-md)] hover:bg-[var(--bg-surface-2)]/60 p-3.5 rounded-2xl flex items-start gap-3 cursor-pointer transition-colors"
              >
                <DocumentIcon extension={doc.fileExtension} />

                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-[13px] text-[var(--ink-1)] mb-1 leading-snug line-clamp-2">
                    {doc.title}
                  </h4>
                  <p className="text-xs text-[var(--ink-3)] mb-2 tabular-nums">
                    {doc.authorName} · {doc.createdAt}
                  </p>
                  <span className="bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--rule)] text-[11px] px-2 py-0.5 rounded-full font-medium inline-flex items-center gap-1 max-w-full">
                    <Users size={11} className="shrink-0" aria-hidden="true" />
                    <span className="truncate">{doc.groupName}</span>
                  </span>
                </div>
              </button>
            ))
          : null}

        {!isLoading && documents.length === 0 ? (
          <div className="text-center py-6 text-[var(--ink-3)] text-sm">
            Chưa có tài liệu mới nào.
          </div>
        ) : null}
      </div>
    </div>
  );
};
