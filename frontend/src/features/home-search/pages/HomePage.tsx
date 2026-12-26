import { useState } from "react";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { paths } from "@app/router/paths";
import { readFileId } from "@app/router/params";
import { Icons } from "@shared/components/icons";
import { DocumentViewerModal } from "@/features/document/components/DocumentViewerModal";
import { HomeSearchInput } from "../components/HomeSearchInput";
import { RecentViewedDocuments } from "../components/RecentViewedDocuments";
import { useRecentViewedDocuments } from "../hooks/useRecentViewedDocuments";
import type { RecentViewedDocument } from "../types";

export function HomePage() {
  const [query, setQuery] = useState("");
  const [viewingDoc, setViewingDoc] = useState<RecentViewedDocument | null>(null);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { documents, isLoading, error, refresh } = useRecentViewedDocuments(6);

  if (readFileId(params)) {
    return <Navigate replace to={{ pathname: paths.documents, search: params.toString() }} />;
  }

  function search(term: string) {
    const q = term.trim();
    if (q) navigate({ pathname: paths.documents, search: new URLSearchParams({ q }).toString() });
  }

  return (
    <div className="flex w-full max-w-150 flex-col items-center gap-8 pb-8 md:pb-12">
      <form
        role="search"
        className="relative z-raised flex w-full flex-col items-center gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          search(query);
        }}
      >
        <h1 translate="no" className="flex items-center gap-3 text-ui-large-title font-semibold tracking-tight text-ink">
          <span className="flex size-12 items-center justify-center rounded-ui-window bg-accent-fill text-accent-ink">
            <Icons.AcademicCap size={30} />
          </span>
          iClass
        </h1>
        <HomeSearchInput value={query} onChange={setQuery} onSearch={search} />
      </form>

      <RecentViewedDocuments
        documents={documents}
        isLoading={isLoading}
        error={error}
        onSelectDocument={setViewingDoc}
        onRetry={() => void refresh()}
      />

      <DocumentViewerModal
        isOpen={Boolean(viewingDoc)}
        onClose={() => {
          setViewingDoc(null);
          void refresh();
        }}
        documentId={viewingDoc?.id ?? null}
        initialFile={
          viewingDoc
            ? {
                id: viewingDoc.id,
                name: viewingDoc.title,
                uploader: viewingDoc.author,
                uploaderId: viewingDoc.authorId,
                uploadDate: viewingDoc.uploadDate,
                fileExtension: viewingDoc.fileExtension,
                status: viewingDoc.status,
                embeddingStatus: viewingDoc.embeddingStatus,
              }
            : null
        }
      />
    </div>
  );
}
