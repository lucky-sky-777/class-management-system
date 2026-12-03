import React from "react";
import { X, Send, User, Sparkles, ExternalLink, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useAIChat } from "@/features/document/hooks/useAIChat";
import type { FileItem, DocumentSourceDto } from "@/features/document/types";

interface DocumentAIChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  file: FileItem | null;
  classId?: string | number;
  topOffsetClass?: string;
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

const getSourceDocId = (
  src: ExtendedSourceDto,
): number | string | undefined => {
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
    /(?:\[|\()((?:Nguồn|nguồn|Tài liệu|tài liệu):\s*([^\])]+))(?:\]|\))(?!\()/gi,
    (fullMatch, innerLabel, rawCitedName) => {
      const citedKey = normalizeForMatch(rawCitedName);
      if (!citedKey) return fullMatch;

      const matchedSrc =
        normalizedSources.find((s) =>
          s.keys.some(
            (k) =>
              k === citedKey || k.includes(citedKey) || citedKey.includes(k),
          ),
        ) || (normalizedSources.length === 1 ? normalizedSources[0] : null);

      if (matchedSrc?.docId) {
        return `[${innerLabel.trim()}](#doc-${matchedSrc.docId})`;
      }
      return fullMatch;
    },
  );

  formattedText = formattedText.replace(
    /(^|\n)((?:Nguồn|nguồn|Tài liệu|tài liệu):\s*([^\n[]+))(?=\n|$)/gi,
    (fullMatch, prefix, innerLabel, rawCitedName) => {
      const citedKey = normalizeForMatch(rawCitedName);
      if (!citedKey) return fullMatch;

      const matchedSrc =
        normalizedSources.find((s) =>
          s.keys.some(
            (k) =>
              k === citedKey || k.includes(citedKey) || citedKey.includes(k),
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

  const {
    input,
    setInput,
    isLoading,
    messages,
    messagesEndRef,
    handleSend,
    handleKeyDown,
  } = useAIChat(chatContext);

  const handleOpenSource = (docId: number | string) => {
    window.open(`/documents/${docId}`, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <div className="h-14 shrink-0 flex items-center justify-between px-4 sm:px-5 bg-[var(--bg-surface)] border-b border-[var(--rule)]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[var(--teal-fill)] border border-[var(--teal-border)] flex items-center justify-center shrink-0">
            <Sparkles size={16} className="text-[var(--teal)]" aria-hidden="true" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-[var(--ink-1)] tracking-tight">
              Trợ lý AI
            </span>
            <span className="text-xs text-[var(--ink-3)] truncate max-w-[240px]">
              {(file as any)?.title || file?.name || "Hỏi đáp tài liệu học tập"}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng trợ lý AI"
          className="text-[var(--ink-3)] hover:text-[var(--ink-1)] p-2 rounded-[var(--r-md)] hover:bg-[var(--bg-surface-2)] transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-5 space-y-6 bg-[var(--bg-paper)]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${
              msg.sender === "user" ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.sender === "user"
                  ? "bg-[var(--bg-surface-2)] border border-[var(--rule)] text-[var(--ink-2)]"
                  : "bg-[var(--primary)] text-white"
              }`}
              aria-hidden="true"
            >
              {msg.sender === "user" ? (
                <User size={15} />
              ) : (
                <Sparkles size={15} />
              )}
            </div>

            <div
              className={`max-w-[85%] text-sm leading-relaxed ${
                msg.sender === "user"
                  ? "bg-[var(--bg-surface)] border border-[var(--rule)] text-[var(--ink-1)] rounded-[var(--r-xl)] rounded-tr-[var(--r-xs)] px-4 py-2.5 whitespace-pre-wrap shadow-[var(--shadow-xs)]"
                  : "bg-transparent text-[var(--ink-1)] pt-0.5 min-w-0 flex-1"
              }`}
            >
              {msg.sender === "user" ? (
                msg.text
              ) : (
                <div className="markdown-content space-y-2.5 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 w-full overflow-hidden">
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
                              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary-text)] hover:underline bg-[var(--primary-fill)] border border-[var(--primary-border)] px-2 py-0.5 rounded-[var(--r-sm)] mx-0.5 my-0.5"
                            >
                              <span>{props.children}</span>
                              <ExternalLink size={11} className="shrink-0" />
                            </button>
                          );
                        }
                        return (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[var(--primary-text)] underline underline-offset-2 break-words"
                            {...cleanProps(props)}
                          >
                            {props.children}
                          </a>
                        );
                      },
                      em: (props) => {
                        const content = String(props.children ?? "");
                        const isSource =
                          content.includes("Nguồn:") ||
                          content.includes("nguồn:");
                        if (isSource) {
                          return (
                            <span
                              className="text-xs italic font-medium text-[var(--ink-3)] inline-block px-1 mx-0.5"
                              {...cleanProps(props)}
                            >
                              {props.children}
                            </span>
                          );
                        }
                        return (
                          <em
                            className="text-[var(--ink-2)] italic"
                            {...cleanProps(props)}
                          >
                            {props.children}
                          </em>
                        );
                      },
                      h1: (props) => (
                        <h1
                          className="text-base font-semibold text-[var(--ink-1)] mt-3 mb-1.5"
                          {...cleanProps(props)}
                        />
                      ),
                      h2: (props) => (
                        <h2
                          className="text-sm font-semibold text-[var(--ink-1)] mt-3 mb-1.5"
                          {...cleanProps(props)}
                        />
                      ),
                      h3: (props) => (
                        <h3
                          className="text-sm font-semibold text-[var(--primary-text)] mt-2.5 mb-1"
                          {...cleanProps(props)}
                        />
                      ),
                      p: (props) => (
                        <p
                          className="leading-relaxed mb-2.5 last:mb-0 text-[var(--ink-2)] break-words"
                          {...cleanProps(props)}
                        />
                      ),
                      ul: (props) => (
                        <ul
                          className="list-disc pl-5 space-y-1 mb-2.5 text-[var(--ink-2)]"
                          {...cleanProps(props)}
                        />
                      ),
                      ol: (props) => (
                        <ol
                          className="list-decimal pl-5 space-y-1 mb-2.5 text-[var(--ink-2)]"
                          {...cleanProps(props)}
                        />
                      ),
                      li: (props) => (
                        <li
                          className="leading-relaxed break-words"
                          {...cleanProps(props)}
                        />
                      ),
                      strong: (props) => (
                        <strong
                          className="font-semibold text-[var(--ink-1)]"
                          {...cleanProps(props)}
                        />
                      ),
                      code: (props) => {
                        const { className, children, ...restProps } =
                          cleanProps(props);
                        const isBlock = /language-/.test(className || "");
                        return isBlock ? (
                          <pre className="bg-[var(--bg-surface)] border border-[var(--rule)] rounded-[var(--r-md)] p-3 my-2.5 overflow-x-auto text-xs text-[var(--ink-1)] font-mono w-full">
                            <code className={className} {...restProps}>
                              {children}
                            </code>
                          </pre>
                        ) : (
                          <code
                            className="bg-[var(--bg-surface-2)] text-[var(--primary-text)] border border-[var(--rule)] rounded-[var(--r-xs)] px-1.5 py-0.5 text-xs font-mono break-all"
                            {...restProps}
                          >
                            {children}
                          </code>
                        );
                      },
                      table: (props) => (
                        <div className="overflow-x-auto my-3 rounded-[var(--r-md)] border border-[var(--rule)] w-full">
                          <table
                            className="data-table text-xs bg-[var(--bg-surface)] min-w-[280px]"
                            {...cleanProps(props)}
                          />
                        </div>
                      ),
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
          <div className="flex gap-3 items-center animate-fade-in">
            <div
              className="w-8 h-8 rounded-full bg-[var(--primary)] flex items-center justify-center shrink-0 text-white"
              aria-hidden="true"
            >
              <Loader2 size={15} className="animate-spin" />
            </div>
            <span className="text-sm text-[var(--ink-3)]">
              Đang suy nghĩ…
            </span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-[var(--bg-surface)] border-t border-[var(--rule)]">
        <div className="relative flex flex-col bg-[var(--bg-surface-2)] rounded-[var(--r-xl)] border border-[var(--rule-md)] focus-within:border-[var(--primary)] focus-within:bg-[var(--bg-surface)] transition-[border-color,background-color] duration-150 overflow-hidden">
          <label htmlFor="ai-chat-input" className="sr-only">
            Câu hỏi cho trợ lý AI
          </label>
          <textarea
            id="ai-chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              file?.name
                ? "Hỏi điều gì đó về tài liệu này…"
                : "Đặt câu hỏi cho trợ lý AI…"
            }
            className="w-full bg-transparent text-[var(--ink-1)] text-sm px-4 py-3 pr-14 max-h-36 outline-none resize-none overflow-y-auto placeholder:text-[var(--ink-3)] leading-relaxed"
            rows={2}
          />
          <div className="absolute bottom-2.5 right-2.5">
            <button
              type="button"
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              aria-label="Gửi câu hỏi"
              className="w-9 h-9 rounded-full bg-[var(--primary)] text-white hover:bg-[var(--primary-hover)] disabled:bg-[var(--bg-surface-3)] disabled:text-[var(--ink-4)] disabled:cursor-not-allowed transition-colors flex items-center justify-center active:scale-95"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
        <p className="text-center mt-2 text-[11px] text-[var(--ink-3)]">
          Trợ lý AI có thể mắc sai sót. Hãy kiểm chứng lại thông tin quan trọng.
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
  topOffsetClass = "top-14",
}) => {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-[1px] z-[504] lg:hidden animate-fade-in"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Trợ lý AI"
        className={`fixed ${topOffsetClass} right-0 bottom-0 w-full lg:w-[480px] bg-[var(--bg-surface)] border-l border-[var(--rule)] z-[505] flex flex-col transition-transform duration-300 ease-[var(--ease-drawer)] shadow-[var(--shadow-lg)] ${
          isOpen ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        {isOpen && (
          <DocumentAIChatContent
            key={file?.id ?? "empty"}
            file={file}
            classId={classId}
            onClose={onClose}
          />
        )}
      </aside>
    </>
  );
};
