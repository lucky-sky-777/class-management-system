import React, { useMemo } from "react";
import * as Icons from "@/components/lg/icons";
import { cn } from "@/lib/cn";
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
              className="mx-0.5 my-0.5 inline-flex items-center gap-1 rounded-ui-control bg-accent/10 px-1.5 py-0.5 text-ui-caption font-medium text-accent-strong hover:underline"
            >
              <span>{props.children}</span>
              <Icons.ArrowUpRight size={12} className="shrink-0" />
            </button>
          );
        }
        return (
          <a // lg-audit-ignore: markdown external link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="break-words text-accent-strong underline underline-offset-2"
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
              className="inline-block px-1 text-ui-caption italic text-ink-2"
              {...cleanProps(props as Record<string, unknown>)}
            >
              {props.children}
            </span>
          );
        }
        return (
          <em
            className="text-ink-2 italic"
            {...cleanProps(props as Record<string, unknown>)}
          >
            {props.children}
          </em>
        );
      },
      h1: (props) => (
        <h1
          className="mt-3 mb-1.5 text-ui-title-3 text-ink"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      h2: (props) => (
        <h2
          className="mt-3 mb-1.5 text-ui-headline text-ink"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      h3: (props) => (
        <h3
          className="mt-2.5 mb-1 text-ui-headline text-ink"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      p: (props) => (
        <p
          className="mb-2.5 break-words text-ui-callout text-ink last:mb-0"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      ul: (props) => (
        <ul
          className="mb-2.5 list-disc space-y-1 pl-5 text-ui-callout text-ink marker:text-ink-3"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      ol: (props) => (
        <ol
          className="mb-2.5 list-decimal space-y-1 pl-5 text-ui-callout text-ink marker:text-ink-3"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      li: (props) => (
        <li
          className="break-words"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      strong: (props) => (
        <strong
          className="font-semibold text-ink"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
      pre: (props) => (
        <pre
          className="custom-scrollbar my-2.5 w-full overflow-x-auto rounded-ui-control bg-surface-2 p-3 font-mono text-ui-caption text-ink"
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
            className="break-words rounded-ui-control bg-surface-2 px-1 py-0.5 font-mono text-ui-caption text-ink"
            {...restProps}
          >
            {children as React.ReactNode}
          </code>
        );
      },
      table: (props) => (
        <div className="my-3 w-full overflow-x-auto rounded-ui-control shadow-hairline">
          <table
            className="lg-table"
            data-density="compact"
            {...cleanProps(props as Record<string, unknown>)}
          />
        </div>
      ),
      hr: (props) => (
        <hr
          className="my-4 border-hairline"
          {...cleanProps(props as Record<string, unknown>)}
        />
      ),
    }),
    [onOpenSource],
  );

  const isUser = msg.sender === "user";

  return (
    <div className={cn("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
      <div
        aria-hidden="true"
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-pill",
          isUser ? "bg-surface-3 text-ink-2" : "bg-ink text-canvas",
        )}
      >
        {isUser ? <Icons.User size={15} /> : <Icons.Assistant size={15} />}
      </div>

      <div
        className={cn(
          "min-w-0 text-ui-callout",
          isUser
            ? "max-w-[85%] whitespace-pre-wrap break-words rounded-ui-card bg-surface-2 px-3.5 py-2.5 text-ink" // lg-audit-ignore: chat bubble max width
            : "flex-1 pt-1 text-ink",
        )}
      >
        {isUser ? (
          msg.text
        ) : (
          <div className="w-full space-y-2 overflow-hidden">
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
