import Link from "next/link";
import { Mail, Globe, ArrowUpRight } from "lucide-react";
import { GithubIcon, LinkedinIcon, XTwitterIcon } from "./icons";
import type { Profile } from "@/types/database";

interface PublicFooterProps {
  profile: Profile | null;
  year?: number;
}

/**
 * Public Footer Component [PRD 4.1 PUB-05, Ticket T-24]
 * - Swiss minimal layout (max-width 1200px, radius 0px, zero shadows, light mode only)
 * - Contains mailto:{contact_email} contact link without form [PRD 4.1 PUB-05]
 * - External social links enforce target="_blank" rel="noopener noreferrer"
 * - Touch targets >= 44x44px (min-h-11 / size-11) with >= 8px gaps
 * - Valid heading hierarchy (h2, no skipped heading levels)
 */
export function PublicFooter({ profile, year = 2026 }: PublicFooterProps) {
  const currentYear = year;
  const fullName = profile?.full_name || "Portfolio";
  const headline = profile?.headline;
  const contactEmail = profile?.contact_email;
  const social = profile?.social_links || {};

  return (
    <footer className="w-full border-t border-border bg-card mt-auto">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-border">
          {/* Col 1: Identity & Headline */}
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center font-heading text-base font-bold text-foreground hover:text-accent transition-colors [transition-duration:var(--motion-duration-hover)] tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {fullName}
            </Link>
            {headline && (
              <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
                {headline}
              </p>
            )}
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Navigation
            </h2>
            <ul className="flex flex-col gap-1 text-sm font-medium">
              <li>
                <Link
                  href="/"
                  className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Projects
                </Link>
              </li>
              <li>
                <Link
                  href="/#contact"
                  className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Contact
                </Link>
              </li>
              {profile?.cv_pdf_url && (
                <li>
                  <a
                    href={profile.cv_pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <span>Curriculum Vitae</span>
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Col 3: Contact & Social Profiles */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Get in Touch
            </h2>

            {contactEmail ? (
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex min-h-11 items-center gap-3 text-sm font-medium text-foreground hover:text-accent transition-colors [transition-duration:var(--motion-duration-hover)] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-none border border-input bg-muted text-foreground group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors [transition-duration:var(--motion-duration-hover)]">
                  <Mail aria-hidden="true" className="size-4" />
                </span>
                <span className="break-all">{contactEmail}</span>
              </a>
            ) : (
              <p className="text-sm text-muted-foreground">
                Email contact link will appear here.
              </p>
            )}

            {/* Social Icons Row (>= 44x44px touch targets with 8px gap) */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {social.github && (
                <a
                  href={social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground hover:bg-muted hover:border-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  aria-label="GitHub Profile"
                >
                  <GithubIcon aria-hidden={true} className="size-4" />
                </a>
              )}

              {social.linkedin && (
                <a
                  href={social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground hover:bg-muted hover:border-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  aria-label="LinkedIn Profile"
                >
                  <LinkedinIcon aria-hidden={true} className="size-4" />
                </a>
              )}

              {(social.twitter || social.x) && (
                <a
                  href={social.twitter || social.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground hover:bg-muted hover:border-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  aria-label="Twitter / X Profile"
                >
                  <XTwitterIcon aria-hidden={true} className="size-4" />
                </a>
              )}

              {social.website && (
                <a
                  href={social.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground hover:bg-muted hover:border-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  aria-label="Personal Website"
                >
                  <Globe aria-hidden="true" className="size-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-8 text-xs text-muted-foreground">
          <p>
            &copy; {currentYear} {fullName}. All rights reserved.
          </p>
          <p>Built with Next.js App Router, Tailwind CSS &amp; Supabase.</p>
        </div>
      </div>
    </footer>
  );
}
