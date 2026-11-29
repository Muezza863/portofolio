"use client";

import { useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Link as LinkIcon,
  Code,
  Quote,
  Eye,
  Edit3,
} from "lucide-react";

interface MarkdownEditorProps {
  label?: string;
  description?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

/**
 * Tabbed Markdown Editor Component [PRD 4.2 ADM-07, SKILLS.md 2.1, Ticket T-14]
 * - Write / Preview tabs
 * - Sanitized preview using react-markdown + rehype-sanitize (NO rehype-raw)
 * - Standard markdown formatting toolbar
 */
export function MarkdownEditor({
  label = "Project Content (Markdown)",
  description = "Write in Markdown. Sanitized preview available in Preview tab.",
  value,
  onChange,
  placeholder = "Write project overview, problem statement, key features, architecture, and challenges...",
  disabled = false,
}: MarkdownEditorProps) {
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Helper to insert markdown formatting at cursor position
  function insertFormatting(prefix: string, suffix = "") {
    if (!textareaRef.current || disabled) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);

    const replacement = `${prefix}${selectedText || "text"}${suffix}`;
    const nextValue =
      value.substring(0, start) + replacement + value.substring(end);

    onChange(nextValue);

    // Restore focus and cursor position after state update
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + (selectedText.length || 4)
      );
    }, 10);
  }

  // Calculate words and characters
  const charCount = value.length;
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-2">
      {/* Label and Tab Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <label className="text-sm font-semibold text-foreground">
            {label}
          </label>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 rounded-xl bg-muted/60 p-1 border border-border/50 text-xs font-medium self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("write")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === "write"
                ? "bg-background text-foreground shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Write</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
              activeTab === "preview"
                ? "bg-background text-foreground shadow-sm font-semibold"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Editor Box */}
      <div className="rounded-2xl border bg-card shadow-sm overflow-hidden focus-within:ring-2 focus-within:ring-ring focus-within:border-transparent transition-all">
        {activeTab === "write" ? (
          <>
            {/* Formatting Toolbar */}
            <div className="flex flex-wrap items-center gap-1 border-b bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground">
              <button
                type="button"
                onClick={() => insertFormatting("**", "**")}
                disabled={disabled}
                className="rounded p-1.5 hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
                title="Bold (**text**)"
              >
                <Bold className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => insertFormatting("*", "*")}
                disabled={disabled}
                className="rounded p-1.5 hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
                title="Italic (*text*)"
              >
                <Italic className="h-3.5 w-3.5" />
              </button>

              <div className="h-4 w-[1px] bg-border mx-1" />

              <button
                type="button"
                onClick={() => insertFormatting("## ")}
                disabled={disabled}
                className="rounded p-1.5 hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
                title="Heading 2 (## Title)"
              >
                <Heading2 className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => insertFormatting("### ")}
                disabled={disabled}
                className="rounded p-1.5 hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
                title="Heading 3 (### Subtitle)"
              >
                <Heading3 className="h-3.5 w-3.5" />
              </button>

              <div className="h-4 w-[1px] bg-border mx-1" />

              <button
                type="button"
                onClick={() => insertFormatting("- ")}
                disabled={disabled}
                className="rounded p-1.5 hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
                title="Bullet List (- item)"
              >
                <List className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => insertFormatting("1. ")}
                disabled={disabled}
                className="rounded p-1.5 hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
                title="Numbered List (1. item)"
              >
                <ListOrdered className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => insertFormatting("> ")}
                disabled={disabled}
                className="rounded p-1.5 hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
                title="Quote (> quote)"
              >
                <Quote className="h-3.5 w-3.5" />
              </button>

              <div className="h-4 w-[1px] bg-border mx-1" />

              <button
                type="button"
                onClick={() => insertFormatting("[", "](https://example.com)")}
                disabled={disabled}
                className="rounded p-1.5 hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
                title="Link ([text](url))"
              >
                <LinkIcon className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => insertFormatting("```\n", "\n```")}
                disabled={disabled}
                className="rounded p-1.5 hover:bg-muted hover:text-foreground disabled:opacity-50 transition-colors"
                title="Code Block (```code```)"
              >
                <Code className="h-3.5 w-3.5" />
              </button>

              <div className="ml-auto text-[11px] text-muted-foreground font-mono">
                {wordCount} words &bull; {charCount} chars
              </div>
            </div>

            {/* Write Textarea */}
            <textarea
              ref={textareaRef}
              rows={12}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              disabled={disabled}
              className="w-full resize-y bg-transparent p-4 font-mono text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none min-h-[260px]"
            />
          </>
        ) : (
          /* Preview Tab: Sanitized Markdown */
          <div className="p-6 min-h-[300px] overflow-y-auto max-h-[500px]">
            {value.trim() ? (
              <div className="space-y-4 text-sm leading-relaxed text-foreground">
                <ReactMarkdown
                  rehypePlugins={[rehypeSanitize]}
                  components={{
                    h1: ({ ...props }) => (
                      <h1 className="text-2xl font-bold tracking-tight text-foreground border-b pb-2 mb-3 mt-6 first:mt-0" {...props} />
                    ),
                    h2: ({ ...props }) => (
                      <h2 className="text-xl font-bold text-foreground mt-5 mb-2" {...props} />
                    ),
                    h3: ({ ...props }) => (
                      <h3 className="text-base font-semibold text-foreground mt-4 mb-1.5" {...props} />
                    ),
                    p: ({ ...props }) => (
                      <p className="leading-relaxed text-foreground/90 my-2" {...props} />
                    ),
                    ul: ({ ...props }) => (
                      <ul className="list-disc pl-6 space-y-1 my-2" {...props} />
                    ),
                    ol: ({ ...props }) => (
                      <ol className="list-decimal pl-6 space-y-1 my-2" {...props} />
                    ),
                    li: ({ ...props }) => (
                      <li className="leading-relaxed" {...props} />
                    ),
                    blockquote: ({ ...props }) => (
                      <blockquote className="border-l-4 border-primary/50 pl-4 py-1 italic my-3 text-muted-foreground bg-muted/20 rounded-r-lg" {...props} />
                    ),
                    a: ({ href, children, ...props }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline hover:text-primary/80 font-medium transition-colors"
                        {...props}
                      >
                        {children}
                      </a>
                    ),
                    code: ({ className, children, ...props }) => {
                      const isBlock = className?.includes("language-") || String(children).includes("\n");
                      return isBlock ? (
                        <pre className="rounded-xl border bg-muted/60 p-4 font-mono text-xs overflow-x-auto my-3 text-foreground">
                          <code {...props}>{children}</code>
                        </pre>
                      ) : (
                        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground" {...props}>
                          {children}
                        </code>
                      );
                    },
                    hr: () => <hr className="my-6 border-border" />,
                  }}
                >
                  {value}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
                <Eye className="h-8 w-8 mb-2 opacity-50" />
                <p className="text-sm font-medium">Nothing to preview yet</p>
                <p className="text-xs mt-0.5">
                  Type markdown content in the Write tab to see its formatted output here.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
