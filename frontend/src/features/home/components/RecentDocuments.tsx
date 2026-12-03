import { Users, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useRecentDocuments } from "@features/home/hooks/useRecentDocuments";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";

export const RecentDocuments = () => {
  const { documents, isLoading } = useRecentDocuments();
  const navigate = useNavigate();

  return (
    <aside className="lg:col-span-1">
      <h2 className="text-lg font-serif font-semibold text-[var(--ink-1)] mb-4">
        Tài liệu mới từ nhóm
      </h2>

      <div className="flex flex-col gap-3">
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-20 w-full rounded-[var(--r-xl)]" />
            ))}
          </div>
        )}

        {!isLoading &&
          documents.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => navigate(`/documents/${doc.id}`)}
              className="w-full text-left bg-[var(--bg-surface)] border border-[var(--rule)] p-4 rounded-[var(--r-xl)] shadow-[var(--shadow-xs)] flex items-start gap-3 hover:bg-[var(--bg-surface-2)] hover:border-[var(--rule-md)] transition-colors active:scale-[0.99]"
            >
              <div className="shrink-0">
                <DocumentIcon extension={doc.fileExtension} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-sans font-semibold text-sm text-[var(--ink-1)] mb-1 leading-snug line-clamp-2 break-words">
                  {doc.title}
                </h3>
                <p className="text-xs text-[var(--ink-3)] mb-2 truncate tabular-nums">
                  {doc.authorName} · {doc.createdAt}
                </p>
                <span className="bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--rule)] text-[11px] px-2 py-0.5 rounded-[var(--r-sm)] font-medium inline-flex items-center gap-1 max-w-full truncate">
                  <Users size={11} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">{doc.groupName}</span>
                </span>
              </div>
            </button>
          ))}

        {!isLoading && documents.length === 0 && (
          <div className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-xl)] py-8 px-4 text-center">
            <FileText
              size={22}
              className="mx-auto mb-2 text-[var(--ink-4)]"
              aria-hidden="true"
            />
            <p className="text-sm text-[var(--ink-3)]">
              Chưa có tài liệu mới nào.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
};
