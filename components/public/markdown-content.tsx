import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";

interface MarkdownContentProps {
  content: string;
  projectTitle: string;
}

/**
 * Sanitized Markdown Content Renderer [PRD 2, 4.1 PUB-03, 6.3, SKILLS.md 2.1]
 * - Uses react-markdown + rehype-sanitize
 * - PROHIBITED: rehype-raw and raw HTML (auto-stripped to prevent XSS)
 * - Converts h1 to h2 to ensure single <h1> per page for accessibility and SEO
 * - External links enforce target="_blank" and rel="noopener noreferrer"
 * - Fallback alt attribute on images uses projectTitle
 */
export function MarkdownContent({ content, projectTitle }: MarkdownContentProps) {
  if (!content || !content.trim()) {
    return null;
  }

  return (
    <div className="prose-clean space-y-6 text-foreground/90 leading-relaxed text-sm sm:text-base">
      <ReactMarkdown
        rehypePlugins={[rehypeSanitize]}
        components={{
          // Demote h1 to h2 so the main page title remains the unique h1
          h1: ({ ...props }) => (
            <h2
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground border-b border-border/60 pb-3 mt-10 mb-4 first:mt-0"
              {...props}
            />
          ),
          h2: ({ ...props }) => (
            <h2
              className="text-xl sm:text-2xl font-bold tracking-tight text-foreground mt-8 mb-3"
              {...props}
            />
          ),
          h3: ({ ...props }) => (
            <h3
              className="text-lg sm:text-xl font-bold text-foreground mt-6 mb-2"
              {...props}
            />
          ),
          h4: ({ ...props }) => (
            <h4
              className="text-base font-semibold text-foreground mt-4 mb-2"
              {...props}
            />
          ),
          p: ({ ...props }) => (
            <p className="leading-relaxed my-4 text-foreground/80 text-sm sm:text-base" {...props} />
          ),
          ul: ({ ...props }) => (
            <ul className="list-disc pl-6 space-y-2 my-4 text-foreground/85 text-sm sm:text-base" {...props} />
          ),
          ol: ({ ...props }) => (
            <ol className="list-decimal pl-6 space-y-2 my-4 text-foreground/85 text-sm sm:text-base" {...props} />
          ),
          li: ({ ...props }) => (
            <li className="leading-relaxed" {...props} />
          ),
          blockquote: ({ ...props }) => (
            <blockquote
              className="border-l-4 border-primary/60 bg-muted/30 pl-5 py-2 my-6 rounded-r-2xl italic text-muted-foreground text-sm sm:text-base"
              {...props}
            />
          ),
          a: ({ href, children, ...props }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80 transition-colors"
              {...props}
            >
              {children}
            </a>
          ),
          code: ({ className, children, ...props }) => {
            const isBlock =
              className?.includes("language-") || String(children).includes("\n");
            return isBlock ? (
              <pre className="rounded-2xl border border-border/80 bg-muted/60 p-5 font-mono text-xs sm:text-sm overflow-x-auto my-6 text-foreground shadow-sm">
                <code {...props}>{children}</code>
              </pre>
            ) : (
              <code
                className="rounded-lg bg-muted px-2 py-0.5 font-mono text-xs text-foreground font-medium"
                {...props}
              >
                {children}
              </code>
            );
          },
          img: ({ src, alt, ...props }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt || projectTitle}
              loading="lazy"
              className="rounded-2xl border border-border shadow-md my-6 w-full max-h-[500px] object-cover"
              {...props}
            />
          ),
          hr: () => <hr className="my-8 border-border/60" />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
