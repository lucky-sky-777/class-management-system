import React, { useMemo } from "react";
import { ExternalLink, Sparkles, User } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Message } from "@/features/document/types";
import { injectSourceLinks } from "./sourceLinks";

const cleanProps = <T extends Record<string, unknown>>(props: T) => {
  const { node, ...rest } = props;
  void node;
  return rest;
};

const REMARK_PLUGINS = [remarkGfm];

interface ChatMessageItemProps {
  message: Message;
  onOpenSource: (docId: number | string) => void;
}

const ChatMessageItemBase: React.FC<ChatMessageItemProps> = ({
  message: msg,
  onOpenSource,
}) => {
  const processedMarkdown = useMemo(
    () => (msg.sender === "user" ? "" : injectSourceLinks(msg.text, msg.sources)),
    [msg.sender, msg.text, msg.sources],
  );

  const components = useMemo<Components>(
    () => ({
      a: (props) => {
        const href = props.href || "";
        const docMatch = href.match(/^(?:#doc-|doc:\/\/|\/documents\/)(\d+)/);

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
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline underline-offset-2 bg-[var(--primary-fill)] px-1.5 py-0.5 rounded-[var(--r-xs)] transition-[background-color] duration-140 mx-0.5 my-0.5"
            >
              <span>{props.children}</span>
              <ExternalLink size={11} className="shrink-0" aria-hidden="true" />
            </button>
          );
        }
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--primary)] underline underline-offset-2 break-words"
            {...cleanProps(props as Record<string, unknown>)}
          >
            {props.children}
          </a>
        );
      },
      em: (props) => {
        const content = String(props.children ?? "");
        if (content.includes("Nguồn:") || content.includes("nguồn:")) {
          return (
            <span
              className="text-xs italic font-medium text-[var(--ink-3)] inline-block px-1"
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
          className="text-base font-bold text-[var(--ink-1)] mt-3 mb-1.5"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      h2: (props) => (
        <h2
          className="text-sm font-bold text-[var(--ink-1)] mt-3 mb-1.5"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      h3: (props) => (
        <h3
          className="text-sm font-semibold text-[var(--primary)] mt-2.5 mb-1"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      p: (props) => (
        <p
          className="leading-relaxed mb-2.5 last:mb-0 text-[var(--ink-2)] break-words"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      ul: (props) => (
        <ul
          className="list-disc pl-5 space-y-1 mb-2.5 text-[var(--ink-2)] marker:text-[var(--ink-3)]"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      ol: (props) => (
        <ol
          className="list-decimal pl-5 space-y-1 mb-2.5 text-[var(--ink-2)] marker:text-[var(--ink-3)]"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      li: (props) => (
        <li
          className="leading-relaxed break-words"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      strong: (props) => (
        <strong
          className="font-semibold text-[var(--ink-1)]"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      pre: (props) => (
        <pre
          className="bg-[var(--bg-surface-2)] border border-[var(--rule)] rounded-[var(--r-md)] p-3 my-2.5 overflow-x-auto text-xs text-[var(--ink-1)] font-mono w-full custom-scrollbar"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      code: (props) => {
        const { className, children, ...restProps } = cleanProps(
          props as Record<string, unknown>,
        );
        const cls = typeof className === "string" ? className : "";
        const isBlock = /language-/.test(cls) || String(children).includes("\n");
        if (isBlock) {
          return (
            <code className={cls} {...restProps}>
              {children as React.ReactNode}
            </code>
          );
        }
        return (
          <code
            className="bg-[var(--bg-surface-2)] text-[var(--primary-text)] border border-[var(--rule)] rounded-[var(--r-xs)] px-1 py-0.5 text-xs font-mono break-words"
            {...restProps}
          >
            {children as React.ReactNode}
          </code>
        );
      },
      table: (props) => (
        <div className="overflow-x-auto my-3 rounded-[var(--r-md)] border border-[var(--rule-md)] w-full">
          <table
            className="w-full text-left text-xs border-collapse bg-[var(--bg-surface)] min-w-[260px]"
            {...cleanProps(props as Record<string, unknown>)}
          />
        </div>
      ),
      thead: (props) => (
        <thead
          className="bg-[var(--bg-surface-2)] border-b border-[var(--rule-md)] text-[var(--ink-1)] font-semibold"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      th: (props) => (
        <th
          className="px-3 py-2 border-r border-[var(--rule)] last:border-none"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      td: (props) => (
        <td
          className="px-3 py-2 border-t border-r border-[var(--rule)] last:border-none text-[var(--ink-2)]"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      hr: (props) => (
        <hr
          className="border-[var(--rule-md)] my-4"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
    }),
    [onOpenSource],
  );

  const isUser = msg.sender === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
      <div
        aria-hidden="true"
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
          isUser
            ? "bg-[var(--bg-surface-2)] text-[var(--ink-2)] border border-[var(--rule)]"
            : "bg-[var(--primary-solid)] text-white"
        }`}
      >
        {isUser ? <User size={15} /> : <Sparkles size={15} />}
      </div>

      <div
        className={[
          "min-w-0 max-w-[85%] text-sm leading-relaxed",
          isUser
            ? "bg-[var(--bg-surface-2)] text-[var(--ink-1)] border border-[var(--rule)] rounded-2xl rounded-tr-sm px-4 py-2.5 whitespace-pre-wrap break-words"
            : "bg-transparent text-[var(--ink-1)] pt-1",
        ].join(" ")}
      >
        {isUser ? (
          msg.text
        ) : (
          <div className="space-y-2 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 w-full overflow-hidden">
            <ReactMarkdown remarkPlugins={REMARK_PLUGINS} components={components}>
              {processedMarkdown}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};

export const ChatMessageItem = React.memo(ChatMessageItemBase);
