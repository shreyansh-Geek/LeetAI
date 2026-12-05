"use client";

import ReactMarkdown from "react-markdown";

export function MarkdownBlock({ content }: { content: string }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-[#D6D1C7] [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-[#24CFA6]">
      <ReactMarkdown
        components={{
          h1: ({ children }) => (
            <h1 className="font-display text-lg font-bold text-[#E8C547] mt-4 mb-1.5">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-display text-base font-bold text-[#E8C547] mt-4 mb-1.5">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="font-display text-sm font-bold text-[#F3EFE6] mt-3 mb-1">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="leading-relaxed">{children}</p>,
          ul: ({ children }) => (
            <ul className="list-disc list-inside space-y-1 text-[#C8C3B9]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside space-y-1 text-[#C8C3B9]">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-[#F3EFE6]">{children}</strong>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-[#E8C547] pl-3 italic text-[#A19D94]">
              {children}
            </blockquote>
          ),
          pre: ({ children }) => (
            <pre className="my-2.5 overflow-x-auto rounded-xl bg-[#0B0B0A] border border-[#2A2925] p-3.5 text-xs font-mono text-[#24CFA6]">
              {children}
            </pre>
          ),
          code: ({ className, children, ...props }) => (
            <code
              className={
                className
                  ? className
                  : "rounded bg-[#1E1E1B] border border-[#2A2925] px-1.5 py-0.5 font-mono text-[12px] text-[#E8C547]"
              }
              {...props}
            >
              {children}
            </code>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#24CFA6] underline hover:text-[#35e2b8]"
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
