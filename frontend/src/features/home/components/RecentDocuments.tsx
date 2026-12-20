import { EmptyState, Icons, Skeleton, UICard, UISectionHeader } from "@/components/lg";
import { useRecentDocuments } from "@features/home/hooks/useRecentDocuments";
import { DocumentIcon } from "@/shared/components/icons/DocumentIcon";

export const RecentDocuments = () => {
  const { documents, isLoading } = useRecentDocuments();

  return (
    <section className="lg:col-span-1">
      <UISectionHeader title="Tài liệu mới từ nhóm" />

      {isLoading ? (
        <UICard padded={false} className="divide-y divide-hairline">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-start gap-3 p-card-ui">
              <Skeleton className="size-8 rounded-ui-control" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </UICard>
      ) : documents.length === 0 ? (
        <UICard>
          <EmptyState
            icon={<Icons.Document size={20} />}
            title="Chưa có tài liệu mới"
            body="Tài liệu mới từ các nhóm của bạn sẽ xuất hiện tại đây."
          />
        </UICard>
      ) : (
        <UICard padded={false} className="divide-y divide-hairline overflow-hidden">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex items-start gap-3 p-card-ui transition-colors hover:bg-ink/[0.02]"
            >
              <DocumentIcon extension={doc.fileExtension} />
              <div className="min-w-0 flex-1">
                <h4 className="line-clamp-2 text-ui-headline text-ink">{doc.title}</h4>
                <p className="mt-0.5 text-ui-subhead text-ink-2">
                  {doc.authorName} · {doc.createdAt}
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-pill bg-surface-2 px-2 py-0.5 text-ui-caption text-ink-2">
                  <Icons.Users size={12} />
                  {doc.groupName}
                </span>
              </div>
            </div>
          ))}
        </UICard>
      )}
    </section>
  );
};
