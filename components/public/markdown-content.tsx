import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";

interface MarkdownContentProps {
  content: string;
  projectTitle: string;
}

/**
 * Sanitized Markdown Content Renderer [PRD 2, 4.1 PUB-03, 6.3, SKILLS.md 2.1, Ticket T-27]
 * - Uses react-markdown + rehype-sanitize (PROHIBITED: rehype-raw / raw HTML)
 * - Enforces 65-75ch readable line measure (max-w-[72ch]) and body text >= 16px
 * - Custom Swiss prose styles: headings (Archivo), lists, blockquotes, code blocks,
 *   horizontally scrollable table container, external links (rel="noopener noreferrer"),
 *   and responsive images (max-width: 100%, fallback alt={projectTitle})
 */
export function MarkdownContent({ content, projectTitle }: MarkdownContentProps) {
  if (!content || !content.trim()) {
    return null;
  }

  return (
    <div className="prose-swiss w-full max-w-[72ch] space-y-5 text-base text-foreground leading-relaxed break-words">
      <ReactMarkdown
        rehypePlugins={[rehypeSanitize]}
        components={{
          // Demote h1 to h2 so the page title remains the unique <h1>
          h1: ({ ...props }) => (
            <h2
              className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground border-b border-border pb-3 mt-10 mb-4 first:mt-0"
              {...props}
            />
          ),
          h2: ({ ...props }) => (
            <h2
              className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-8 mb-3"
              {...props}
            />
          ),
          h3: ({ ...props }) => (
            <h3
              className="font-heading text-lg sm:text-xl font-bold text-foreground mt-6 mb-2"
              {...props}
            />
          ),
          h4: ({ ...props }) => (
            <h4
              className="font-heading text-base font-bold text-foreground mt-5 mb-2"
              {...props}
            />
          ),
          p: ({ ...props }) => (
            <p
              className="text-base leading-relaxed text-foreground my-4"
              {...props}
            />
          ),
          ul: ({ ...props }) => (
            <ul
              className="list-disc pl-6 space-y-2 my-4 text-base text-foreground leading-relaxed"
              {...props}
            />
          ),
          ol: ({ ...props }) => (
            <ol
              className="list-decimal pl-6 space-y-2 my-4 text-base text-foreground leading-relaxed"
              {...props}
            />
          ),
          li: ({ ...props }) => (
            <li className="leading-relaxed" {...props} />
          ),
          blockquote: ({ ...props }) => (
            <blockquote
              className="rounded-none border-l-4 border-primary bg-muted pl-5 pr-4 py-3 my-6 text-base text-foreground italic"
              {...props}
            />
          ),
          a: ({ href, children, ...props }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-accent underline underline-offset-4 hover:text-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              {...props}
            >
              {children}
            </a>
          ),
          pre: ({ children, ...props }) => (
            <pre
              className="my-6 w-full max-w-full overflow-x-auto rounded-none border border-input bg-muted p-4 sm:p-5 font-mono text-sm text-foreground leading-relaxed"
              {...props}
            >
              {children}
            </pre>
          ),
          code: ({ className, children, ...props }) => {
            const isBlock =
              Boolean(className?.includes("language-")) ||
              String(children).includes("\n");
            if (isBlock) {
              return (
                <code className="font-mono text-sm text-foreground" {...props}>
                  {children}
                </code>
              );
            }
            return (
              <code
                className="rounded-none border border-border bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground break-words"
                {...props}
              >
                {children}
              </code>
            );
          },
          table: ({ children, ...props }) => (
            <div className="my-6 w-full max-w-full overflow-x-auto rounded-none border border-input bg-card">
              <table
                className="w-full border-collapse text-left text-sm text-foreground"
                {...props}
              >
                {children}
              </table>
            </div>
          ),
          thead: ({ ...props }) => (
            <thead className="border-b border-input bg-muted font-semibold" {...props} />
          ),
          tbody: ({ ...props }) => (
            <tbody className="divide-y divide-border" {...props} />
          ),
          tr: ({ ...props }) => (
            <tr className="hover:bg-muted/50 transition-colors" {...props} />
          ),
          th: ({ ...props }) => (
            <th className="px-4 py-3 font-semibold text-foreground whitespace-nowrap" {...props} />
          ),
          td: ({ ...props }) => (
            <td className="px-4 py-3 text-muted-foreground align-top" {...props} />
          ),
          img: ({ src, alt, ...props }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt || projectTitle}
              loading="lazy"
              className="my-6 block max-w-full h-auto rounded-none border border-input bg-muted"
              {...props}
            />
          ),
          hr: () => <hr className="my-8 border-border" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
