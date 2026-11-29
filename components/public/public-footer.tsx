import Link from "next/link";
import { Mail, Globe, ArrowUpRight } from "lucide-react";
import { GithubIcon, LinkedinIcon, XTwitterIcon } from "./icons";
import type { Profile } from "@/types/database";

interface PublicFooterProps {
  profile: Profile | null;
  year?: number;
}

/**
 * Public Footer Component [PRD 4.1 PUB-05, Ticket T-16]
 * - Contains mailto:{contact_email} contact link without form [PRD 4.1 PUB-05]
 * - Social profile links (target="_blank" rel="noopener noreferrer") [PRD 2.3]
 * - Navigation links & copyright
 * - Responsive at 360 px, 768 px, and 1280 px
 */
export function PublicFooter({ profile, year = 2026 }: PublicFooterProps) {
  const currentYear = year;
  const fullName = profile?.full_name || "Portfolio";
  const headline = profile?.headline;
  const contactEmail = profile?.contact_email;
  const social = profile?.social_links || {};

  return (
    <footer className="w-full border-t border-border/60 bg-card/40 backdrop-blur-sm mt-auto">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-border/50">
          {/* Col 1: Identity & Headline */}
          <div className="space-y-3">
            <Link
              href="/"
              className="text-base font-bold text-foreground hover:text-primary transition-colors tracking-tight"
            >
              {fullName}
            </Link>
            {headline && (
              <p className="text-xs text-muted-foreground leading-relaxed max-w-sm">
                {headline}
              </p>
            )}
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <Link
                  href="/"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Projects
                </Link>
              </li>
              <li>
                <Link
                  href="/#about"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  About
                </Link>
              </li>
              {profile?.cv_pdf_url && (
                <li>
                  <a
                    href={profile.cv_pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                  >
                    <span>Curriculum Vitae</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Col 3: Contact & Social Profiles */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Get in Touch
            </h4>

            {contactEmail ? (
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-2 text-xs font-medium text-foreground hover:text-primary transition-colors py-1 group"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Mail className="h-3.5 w-3.5" />
                </div>
                <span>{contactEmail}</span>
              </a>
            ) : (
              <p className="text-xs text-muted-foreground">
                Email contact link will appear here.
              </p>
            )}

            {/* Social Icons Row */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {social.github && (
                <a
                  href={social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  aria-label="GitHub Profile"
                >
                  <GithubIcon className="h-4 w-4" />
                </a>
              )}

              {social.linkedin && (
                <a
                  href={social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  aria-label="LinkedIn Profile"
                >
                  <LinkedinIcon className="h-4 w-4" />
                </a>
              )}

              {(social.twitter || social.x) && (
                <a
                  href={social.twitter || social.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  aria-label="Twitter / X Profile"
                >
                  <XTwitterIcon className="h-3.5 w-3.5" />
                </a>
              )}

              {social.website && (
                <a
                  href={social.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  aria-label="Personal Website"
                >
                  <Globe className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 text-xs text-muted-foreground">
          <p>
            &copy; {currentYear} {fullName}. All rights reserved.
          </p>
          <p className="text-[11px] opacity-75">
            Built with Next.js App Router, Tailwind CSS &amp; Supabase.
          </p>
        </div>
      </div>
    </footer>
  );
}
