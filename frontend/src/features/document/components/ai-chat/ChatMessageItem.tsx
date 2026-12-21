import React from "react";
import { ExternalLink, MessageSquareText, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message } from "@/features/document/types";
import { injectSourceLinks } from "./sourceLinks";

const cleanProps = <T extends Record<string, unknown>>(props: T) => {
  const { node, ...rest } = props;
  void node;
  return rest;
};

interface ChatMessageItemProps {
  message: Message;
  onOpenSource: (docId: number | string) => void;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message: msg,
  onOpenSource,
}) => {
  return (
    <div
      className={`flex gap-4 ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 border ${
          msg.sender === "user"
            ? "bg-[var(--bg-surface-2)] border-[var(--rule)] text-[var(--ink-2)]"
            : "bg-[var(--ink-1)] border-transparent text-[var(--bg-surface)]"
        }`}
      >
        {msg.sender === "user" ? (
          <User size={15} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <MessageSquareText size={15} strokeWidth={1.75} aria-hidden="true" />
        )}
      </div>

      {/* Message body */}
      <div
        className={`max-w-[88%] text-[14px] leading-relaxed ${
          msg.sender === "user"
            ? "bg-[var(--bg-surface-2)] border border-[var(--rule)] text-[var(--ink-1)] rounded-[12px] px-3.5 py-2.5 whitespace-pre-wrap"
            : "bg-transparent text-[var(--ink-1)] py-0.5"
        }`}
      >
        {msg.sender === "user" ? (
          msg.text
        ) : (
          <div className="markdown-content space-y-3 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 w-full overflow-hidden">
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
                          onOpenSource(docId);
                        }}
                        title="Nhấn để mở tài liệu này"
                        className="inline-flex items-center gap-1.5 text-[12px] italic font-medium text-[var(--primary)] hover:text-[var(--primary-hover)] underline underline-offset-4 hover:bg-[var(--primary-fill)] px-1.5 py-0.5 rounded-[var(--r-xs)] transition-colors cursor-pointer select-none mx-1 my-0.5"
                      >
                        <span>{props.children}</span>
                        <ExternalLink
                          size={12}
                          className="inline opacity-80 shrink-0"
                        />
                      </button>
                    );
                  }
                  return (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--primary)] underline underline-offset-2 hover:text-[var(--primary-hover)] break-words transition-colors"
                      {...cleanProps(props as Record<string, unknown>)}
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
                        className="text-[12px] italic font-medium text-[var(--ink-3)] inline-block px-1 opacity-80 select-none mx-1"
                        {...cleanProps(props as Record<string, unknown>)}
                      >
                        {props.children}
                      </span>
                    );
                  }
                  return (
                    <em
                      className="text-[var(--ink-2)] italic"
                      {...cleanProps(props as Record<string, unknown>)}
                    >
                      {props.children}
                    </em>
                  );
                },
                h1: (props) => (
                  <h1
                    className="text-lg font-bold text-[var(--ink-1)] mt-4 mb-2"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
                h2: (props) => (
                  <h2
                    className="text-base font-bold text-[var(--ink-1)] mt-4 mb-2"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
                h3: (props) => (
                  <h3
                    className="text-[15px] font-semibold text-[var(--primary)] mt-3 mb-2"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
                p: (props) => (
                  <p
                    className="leading-7 mb-3 last:mb-0 text-[var(--ink-2)] break-words"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
                ul: (props) => (
                  <ul
                    className="list-disc pl-6 space-y-1.5 mb-3 text-[var(--ink-2)] marker:text-[var(--ink-3)]"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
                ol: (props) => (
                  <ol
                    className="list-decimal pl-6 space-y-1.5 mb-3 text-[var(--ink-2)] marker:text-[var(--ink-3)]"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
                li: (props) => (
                  <li
                    className="pl-1 leading-relaxed break-words"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
                strong: (props) => (
                  <strong
                    className="font-semibold text-[var(--ink-1)]"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
                code: (props) => {
                  const { className, children, ...restProps } = cleanProps(
                    props as Record<string, unknown>,
                  );
                  const cls = typeof className === "string" ? className : "";
                  const isBlock = /language-/.test(cls);
                  return isBlock ? (
                    <pre className="bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] p-4 my-3 overflow-x-auto text-[13px] text-[var(--ink-1)] font-mono shadow-[var(--shadow-xs)] pb-5 w-full">
                      <code className={cls} {...restProps}>
                        {children as React.ReactNode}
                      </code>
                    </pre>
                  ) : (
                    <code
                      className="bg-[var(--bg-surface-2)] text-[var(--primary)] border border-[var(--rule)] rounded-[var(--r-xs)] px-1.5 py-0.5 text-[13px] font-mono break-all"
                      {...restProps}
                    >
                      {children as React.ReactNode}
                    </code>
                  );
                },
                table: (props) => (
                  <div className="overflow-x-auto my-4 rounded-[var(--r-md)] border border-[var(--rule-md)] pb-3 w-full">
                    <table
                      className="w-full text-left text-sm border-collapse bg-[var(--bg-surface)] min-w-[300px]"
                      {...cleanProps(props as Record<string, unknown>)}
                    />
                  </div>
                ),
                thead: (props) => (
                  <thead
                    className="bg-[var(--bg-surface-2)] border-b border-[var(--rule-md)] text-[var(--ink-1)] font-medium"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
                th: (props) => (
                  <th
                    className="px-4 py-3 border-r border-[var(--rule)] last:border-none"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
                td: (props) => (
                  <td
                    className="px-4 py-3 border-t border-r border-[var(--rule)] last:border-none text-[var(--ink-2)]"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
                hr: (props) => (
                  <hr
                    className="border-[var(--rule-md)] my-6"
                    {...cleanProps(props as Record<string, unknown>)}
                  />
                ),
              }}
            >
              {injectSourceLinks(msg.text, msg.sources)}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};
