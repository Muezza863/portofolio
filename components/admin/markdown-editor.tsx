"use client";

import { useId, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import {
  Bold,
  Code,
  Edit3,
  Eye,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface MarkdownEditorProps {
  id?: string;
  label?: string;
  description?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

/**
 * Tabbed Markdown Editor Component [PRD 4.2 ADM-07, SKILLS.md 2.1, Ticket T-14]
 * - Write / Preview shared Tabs (@base-ui/react/tabs)
 * - Sanitized preview using react-markdown + rehype-sanitize (NO rehype-raw)
 * - Standard markdown formatting toolbar with 44x44px touch targets
 */
export function MarkdownEditor({
  id,
  label = "Project Content (Markdown)",
  description = "Write in Markdown. Sanitized preview available in Preview tab.",
  value,
  onChange,
  placeholder = "Write project overview, problem statement, key features, architecture, and challenges...",
  disabled = false,
}: MarkdownEditorProps) {
  const generatedId = useId();
  const editorId = id || generatedId;

  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + (selectedText.length || 4)
      );
    }, 10);
  }

  const charCount = value.length;
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;

  return (
    <Tabs
      value={activeTab}
      onValueChange={(val) =>
        setActiveTab(val === "preview" ? "preview" : "write")
      }
      className="space-y-2"
    >
      {/* Label and Tab Switch */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label
            htmlFor={editorId}
            className="block text-sm font-semibold text-foreground"
          >
            {label}
          </label>
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>

        <TabsList>
          <TabsTrigger value="write">
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            <span>Write</span>
          </TabsTrigger>
          <TabsTrigger value="preview">
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Preview</span>
          </TabsTrigger>
        </TabsList>
      </div>

      {/* Editor / Preview Frame */}
      <div className="overflow-hidden border border-input bg-card">
        <TabsContent value="write" className="mt-0">
          {/* Formatting Toolbar */}
          <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/40 px-2 py-1 text-xs text-muted-foreground">
            <button
              type="button"
              onClick={() => insertFormatting("**", "**")}
              disabled={disabled}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              title="Bold (**text**)"
              aria-label="Insert bold formatting"
            >
              <Bold className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => insertFormatting("*", "*")}
              disabled={disabled}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              title="Italic (*text*)"
              aria-label="Insert italic formatting"
            >
              <Italic className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

            <button
              type="button"
              onClick={() => insertFormatting("## ")}
              disabled={disabled}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              title="Heading 2 (## Title)"
              aria-label="Insert Heading 2"
            >
              <Heading2 className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => insertFormatting("### ")}
              disabled={disabled}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              title="Heading 3 (### Subtitle)"
              aria-label="Insert Heading 3"
            >
              <Heading3 className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

            <button
              type="button"
              onClick={() => insertFormatting("- ")}
              disabled={disabled}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              title="Bullet List (- item)"
              aria-label="Insert bullet list"
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => insertFormatting("1. ")}
              disabled={disabled}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              title="Numbered List (1. item)"
              aria-label="Insert numbered list"
            >
              <ListOrdered className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => insertFormatting("> ")}
              disabled={disabled}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              title="Quote (> quote)"
              aria-label="Insert blockquote"
            >
              <Quote className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="mx-1 h-5 w-px bg-border" aria-hidden="true" />

            <button
              type="button"
              onClick={() => insertFormatting("[", "](https://example.com)")}
              disabled={disabled}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              title="Link ([text](url))"
              aria-label="Insert hyperlink"
            >
              <LinkIcon className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => insertFormatting("```\n", "\n```")}
              disabled={disabled}
              className="inline-flex h-11 w-11 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              title="Code Block (```code```)"
              aria-label="Insert code block"
            >
              <Code className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="ml-auto px-2 font-mono text-xs text-muted-foreground tabular-nums">
              {wordCount} words &bull; {charCount} chars
            </div>
          </div>

          {/* Write Textarea */}
          <textarea
            id={editorId}
            ref={textareaRef}
            rows={12}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            className="min-h-[260px] w-full resize-y bg-transparent p-4 font-mono text-base leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          />
        </TabsContent>

        <TabsContent value="preview" className="mt-0">
          {/* Preview Tab: Sanitized Markdown */}
          <div className="max-h-[500px] min-h-[300px] overflow-y-auto p-6">
            {value.trim() ? (
              <div className="max-w-[70ch] space-y-4 text-sm leading-relaxed text-foreground">
                <ReactMarkdown
                  rehypePlugins={[rehypeSanitize]}
                  components={{
                    h1: ({ ...props }) => (
                      <h1
                        className="mt-6 mb-3 border-b border-border pb-2 text-2xl font-bold tracking-tight text-foreground first:mt-0"
                        {...props}
                      />
                    ),
                    h2: ({ ...props }) => (
                      <h2
                        className="mt-5 mb-2 text-xl font-bold text-foreground"
                        {...props}
                      />
                    ),
                    h3: ({ ...props }) => (
                      <h3
                        className="mt-4 mb-1.5 text-base font-semibold text-foreground"
                        {...props}
                      />
                    ),
                    p: ({ ...props }) => (
                      <p
                        className="my-2 leading-relaxed text-foreground"
                        {...props}
                      />
                    ),
                    ul: ({ ...props }) => (
                      <ul
                        className="my-2 list-disc space-y-1 pl-6"
                        {...props}
                      />
                    ),
                    ol: ({ ...props }) => (
                      <ol
                        className="my-2 list-decimal space-y-1 pl-6"
                        {...props}
                      />
                    ),
                    li: ({ ...props }) => (
                      <li className="leading-relaxed" {...props} />
                    ),
                    blockquote: ({ ...props }) => (
                      <blockquote
                        className="my-3 border-l-4 border-primary bg-muted/30 py-2 pl-4 italic text-muted-foreground"
                        {...props}
                      />
                    ),
                    a: ({ href, children, ...props }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary underline transition-colors hover:text-primary/80"
                        {...props}
                      >
                        {children}
                      </a>
                    ),
                    code: ({ className, children, ...props }) => {
                      const isBlock =
                        className?.includes("language-") ||
                        String(children).includes("\n");
                      return isBlock ? (
                        <pre className="my-3 overflow-x-auto border border-border bg-muted p-4 font-mono text-xs text-foreground">
                          <code {...props}>{children}</code>
                        </pre>
                      ) : (
                        <code
                          className="border border-border bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground"
                          {...props}
                        >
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
                <Eye className="mb-2 h-8 w-8 opacity-60" aria-hidden="true" />
                <p className="text-sm font-medium text-foreground">
                  Nothing to preview yet
                </p>
                <p className="mt-1 text-xs">
                  Type markdown content in the Write tab to see its sanitized output here.
                </p>
              </div>
            )}
          </div>
        </TabsContent>
      </div>
    </Tabs>
  );
}
