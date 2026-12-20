import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button, Glass, Icons } from "@/components/lg";
import { useAIChat } from "@/features/document/hooks/useAIChat";
import type { FileItem, DocumentSourceDto } from "@/features/document/types";
import { cn } from "@/lib/cn";

interface DocumentAIChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  file: FileItem | null;
  classId?: string | number;
}

interface ExtendedSourceDto extends DocumentSourceDto {
  title?: string;
  file_name?: string;
  documentId?: number;
  document_id?: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const cleanProps = <T extends Record<string, any>>(props: T) => {
  const { node, ...rest } = props;
  void node;
  return rest;
};

const getSourceDocId = (src: ExtendedSourceDto): number | string | undefined => {
  return src.id ?? src.documentId ?? src.document_id;
};

const normalizeForMatch = (str: string): string => {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/\.[a-z0-9]{1,6}$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
};

const injectSourceLinks = (text: string, sources?: ExtendedSourceDto[]) => {
  if (!text) return "";
  if (!sources || sources.length === 0) {
    return text.replace(
      /(?:^|\n|\s)(\[?(?:Nguồn|nguồn):\s*[^\n\]]+\]?)/gi,
      " *$1* ",
    );
  }

  const normalizedSources = sources
    .map((src) => {
      const docId = getSourceDocId(src);
      const rawNames = [src.title, src.fileName, src.file_name].filter(
        Boolean,
      ) as string[];
      const keys = rawNames.map(normalizeForMatch).filter(Boolean);
      return { docId, keys };
    })
    .filter((item) => item.docId && item.keys.length > 0);

  let formattedText = text;

  formattedText = formattedText.replace(
    /(?:\[|\()((?:Nguồn|nguồn|Tài liệu|tài liệu):\s*([^\]\)]+))(?:\]|\))(?!\()/gi,
    (fullMatch, innerLabel, rawCitedName) => {
      const citedKey = normalizeForMatch(rawCitedName);
      if (!citedKey) return fullMatch;

      const matchedSrc =
        normalizedSources.find((s) =>
          s.keys.some(
            (k) => k === citedKey || k.includes(citedKey) || citedKey.includes(k),
          ),
        ) || (normalizedSources.length === 1 ? normalizedSources[0] : null);

      if (matchedSrc?.docId) {
        return `[${innerLabel.trim()}](#doc-${matchedSrc.docId})`;
      }
      return fullMatch;
    },
  );

  formattedText = formattedText.replace(
    /(^|\n)((?:Nguồn|nguồn|Tài liệu|tài liệu):\s*([^\n\[]+))(?=\n|$)/gi,
    (fullMatch, prefix, innerLabel, rawCitedName) => {
      const citedKey = normalizeForMatch(rawCitedName);
      if (!citedKey) return fullMatch;

      const matchedSrc =
        normalizedSources.find((s) =>
          s.keys.some(
            (k) => k === citedKey || k.includes(citedKey) || citedKey.includes(k),
          ),
        ) || (normalizedSources.length === 1 ? normalizedSources[0] : null);

      if (matchedSrc?.docId) {
        return `${prefix}[${innerLabel.trim()}](#doc-${matchedSrc.docId})`;
      }
      return fullMatch;
    },
  );

  return formattedText;
};

const DocumentAIChatContent: React.FC<{
  file: FileItem | null;
  classId?: string | number;
  onClose: () => void;
}> = ({ file, classId, onClose }) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chatContext: any = file
    ? { type: "document", file, classId }
    : classId
      ? { type: "classroom", classId, className: "Lớp học" }
      : { type: "global" };

  const [isModeOpen, setIsModeOpen] = React.useState(false);
  const {
    input,
    setInput,
    isLoading,
    messages,
    messagesEndRef,
    handleSend,
    handleKeyDown,
    retrievalMode,
    setRetrievalMode,
  } = useAIChat(chatContext);

  const handleOpenSource = (docId: number | string) => {
    window.open(`/documents/${docId}`, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-hairline bg-surface px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid size-8 shrink-0 place-items-center rounded-pill bg-surface-2 text-accent-strong">
            <Icons.Chat size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-ui-headline text-ink">Trợ lý AI</p>
            <p className="truncate text-ui-caption text-ink-2">
              {(file as { title?: string } | null)?.title || file?.name || "Hỗ trợ nhóm học"}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-ui"
          onClick={onClose}
          aria-label="Đóng trợ lý AI"
        >
          <Icons.X size={18} />
        </Button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto bg-surface px-4 py-5 no-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "flex gap-3",
              msg.sender === "user" ? "flex-row-reverse" : "flex-row",
            )}
          >
            <div
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-pill",
                msg.sender === "user"
                  ? "bg-surface-3 text-ink-2"
                  : "bg-accent-fill text-accent-ink",
              )}
            >
              {msg.sender === "user" ? <Icons.User size={16} /> : <Icons.Chat size={16} />}
            </div>

            <div
              className={cn(
                "max-w-[85%] text-ui-body",
                msg.sender === "user"
                  ? "whitespace-pre-wrap rounded-ui-card bg-surface-2 px-3.5 py-2.5 text-ink"
                  : "py-0.5 text-ink",
              )}
            >
              {msg.sender === "user" ? (
                msg.text
              ) : (
                <div className="w-full space-y-2.5 overflow-hidden">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      a: (props) => {
                        const href = props.href || "";
                        const docMatch = href.match(
                          /^(?:#doc-|doc:\/\/|\/documents\/)(\d+)/,
                        );

                        if (docMatch) {
                          const docId = Number(docMatch[1]);
                          return (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleOpenSource(docId);
                              }}
                              title="Nhấn để mở tài liệu này"
                              className="mx-0.5 inline-flex items-center gap-1 rounded-ui-control px-1.5 py-0.5 text-ui-subhead font-medium text-accent-strong underline underline-offset-2 transition-colors hover:bg-accent/10"
                            >
                              <span>{props.children}</span>
                              <Icons.ArrowUpRight size={12} />
                            </button>
                          );
                        }
                        return (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="break-words text-accent-strong underline underline-offset-2"
                            {...cleanProps(props)}
                          >
                            {props.children}
                          </a>
                        );
                      },
                      em: (props) => {
                        const content = String(props.children ?? "");
                        const isSource =
                          content.includes("Nguồn:") || content.includes("nguồn:");
                        if (isSource) {
                          return (
                            <span
                              className="mx-0.5 inline-block text-ui-caption italic text-ink-2"
                              {...cleanProps(props)}
                            >
                              {props.children}
                            </span>
                          );
                        }
                        return (
                          <em className="italic text-ink-2" {...cleanProps(props)}>
                            {props.children}
                          </em>
                        );
                      },
                      h1: (props) => (
                        <h1 className="mt-3 text-ui-title-3 text-ink" {...cleanProps(props)} />
                      ),
                      h2: (props) => (
                        <h2 className="mt-3 text-ui-title-3 text-ink" {...cleanProps(props)} />
                      ),
                      h3: (props) => (
                        <h3 className="mt-2 text-ui-headline text-ink" {...cleanProps(props)} />
                      ),
                      p: (props) => (
                        <p className="mb-2 break-words text-ui-body text-ink-2 last:mb-0" {...cleanProps(props)} />
                      ),
                      ul: (props) => (
                        <ul className="mb-2 list-disc space-y-1 pl-5 text-ui-body text-ink-2" {...cleanProps(props)} />
                      ),
                      ol: (props) => (
                        <ol className="mb-2 list-decimal space-y-1 pl-5 text-ui-body text-ink-2" {...cleanProps(props)} />
                      ),
                      li: (props) => (
                        <li className="break-words" {...cleanProps(props)} />
                      ),
                      strong: (props) => (
                        <strong className="font-semibold text-ink" {...cleanProps(props)} />
                      ),
                      code: (props) => {
                        const { className, children, ...restProps } = cleanProps(props);
                        const isBlock = /language-/.test(className || "");
                        return isBlock ? (
                          <pre className="my-2 w-full overflow-x-auto rounded-ui-control border border-hairline bg-surface-2 p-3 font-mono text-ui-callout text-ink">
                            <code className={className} {...restProps}>
                              {children}
                            </code>
                          </pre>
                        ) : (
                          <code
                            className="break-all rounded-ui-control bg-surface-2 px-1.5 py-0.5 font-mono text-ui-callout text-accent-strong"
                            {...restProps}
                          >
                            {children}
                          </code>
                        );
                      },
                      table: (props) => (
                        <div className="my-3 w-full overflow-x-auto rounded-ui-control border border-hairline">
                          <table className="lg-table" {...cleanProps(props)} />
                        </div>
                      ),
                      thead: (props) => <thead {...cleanProps(props)} />,
                      th: (props) => <th {...cleanProps(props)} />,
                      td: (props) => <td {...cleanProps(props)} />,
                      hr: (props) => <hr className="my-4 border-hairline" {...cleanProps(props)} />,
                    }}
                  >
                    {injectSourceLinks(msg.text, msg.sources)}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-3">
            <div className="grid size-8 shrink-0 place-items-center rounded-pill bg-accent-fill text-accent-ink">
              <Icons.Chat size={16} />
            </div>
            <div className="flex items-center gap-2 text-ui-callout text-ink-2">
              <div className="size-4 animate-spin rounded-pill border-2 border-hairline-strong border-t-accent-strong" />
              <span>Đang suy nghĩ...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-hairline bg-surface p-4">
        <div className="relative flex flex-col overflow-visible rounded-ui-card border border-hairline bg-ink/[0.05] focus-within:border-accent-strong focus-within:bg-surface focus-within:ring-2 focus-within:ring-accent/20">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              file?.name ? "Hỏi điều gì đó về tài liệu này..." : "Đặt câu hỏi cho AI..."
            }
            className="max-h-36 w-full resize-none overflow-y-auto bg-transparent px-3.5 pb-12 pt-3 text-ui-body text-ink outline-none no-scrollbar placeholder:text-ink-3"
            rows={1}
          />

          <div className="absolute bottom-2 left-2">
            {isModeOpen && (
              <Glass
                variant="thick"
                shape="card"
                className="lg-menu absolute bottom-10 left-0 z-popover w-[16rem] rounded-ui-card"
              >
                <div className="px-2.5 py-1.5 text-ui-caption text-ink-2">Chế độ truy xuất</div>
                <button
                  type="button"
                  onClick={() => {
                    setRetrievalMode("STANDARD");
                    setIsModeOpen(false);
                  }}
                  className="lg-menu__item h-auto py-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-ui-callout font-medium">Tiêu chuẩn</div>
                    <div className="text-ui-caption opacity-75">Truy xuất trực tiếp, phản hồi nhanh</div>
                  </div>
                  {retrievalMode === "STANDARD" && <Icons.Check size={16} />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRetrievalMode("HYDE");
                    setIsModeOpen(false);
                  }}
                  className="lg-menu__item h-auto py-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-ui-callout font-medium">Nâng cao (HyDE)</div>
                    <div className="text-ui-caption opacity-75">Mở rộng ngữ nghĩa trước khi truy xuất</div>
                  </div>
                  {retrievalMode === "HYDE" && <Icons.Check size={16} />}
                </button>
              </Glass>
            )}

            <Button
              type="button"
              variant="ghost"
              size="xs"
              disabled={isLoading}
              onClick={() => setIsModeOpen((prev) => !prev)}
            >
              <Icons.Adjustments size={14} />
              <span>{retrievalMode === "HYDE" ? "Nâng cao" : "Tiêu chuẩn"}</span>
              <Icons.ChevronDown size={14} />
            </Button>
          </div>

          <div className="absolute bottom-2 right-2">
            <Button
              type="button"
              variant="accent"
              size="icon-ui"
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              aria-label="Gửi câu hỏi"
            >
              <Icons.Send size={16} />
            </Button>
          </div>
        </div>
        <p className="mt-2 text-center text-ui-caption text-ink-2">
          Trợ lý AI có thể cung cấp thông tin không chính xác. Hãy kiểm chứng lại.
        </p>
      </div>
    </>
  );
};

export const DocumentAIChatSidebar: React.FC<DocumentAIChatSidebarProps> = ({
  isOpen,
  onClose,
  file,
  classId,
}) => {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-[101] bg-scrim lg:hidden" // lg-audit-ignore: layered between viewer z-[100] and drawer z-[102]
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <div
        className={cn(
          "fixed bottom-0 right-0 top-[60px] z-[102] flex w-full flex-col border-l border-hairline bg-surface shadow-elev-3 transition-transform duration-base ease-lg-out lg:w-[480px]", // lg-audit-ignore: matches DocumentViewerModal z-index stack
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        {isOpen && (
          <DocumentAIChatContent
            key={file?.id ?? "empty"}
            file={file}
            classId={classId}
            onClose={onClose}
          />
        )}
      </div>
    </>
  );
};
