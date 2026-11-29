import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Mail,
  FolderKanban,
  Sparkles,
  Globe,
} from "lucide-react";
import { getProfile, getPublishedProjects } from "@/lib/data/queries";
import { ProjectCard } from "@/components/public/project-card";
import { EmptyState } from "@/components/public/empty-state";
import { GithubIcon, LinkedinIcon, XTwitterIcon } from "@/components/public/icons";
import { getCanonicalUrl, getSiteUrl } from "@/lib/seo/config";

/**
 * Dynamic metadata for public homepage [PRD 8, Ticket T-20]
 */
export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const fullName = profile?.full_name || "Portfolio";
  const title = profile?.headline
    ? `${fullName} | ${profile.headline}`
    : `${fullName} - Software Engineer Portfolio`;
  const description =
    profile?.bio ||
    profile?.headline ||
    "Personal portfolio, case studies, and engineering projects.";
  const canonical = getCanonicalUrl("/");
  const ogImageUrl = profile?.avatar_url || getCanonicalUrl("/opengraph-image");

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: fullName,
      locale: "en_US",
      type: "website",
      images: [
        {
          url: ogImageUrl,
          alt: fullName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
      creator: profile?.social_links?.twitter || profile?.social_links?.x,
    },
  };
}

/**
 * Public Homepage Component [PRD 4.1 PUB-01, PUB-04, PUB-05, Ticket T-17, T-20]
 * - Profile Hero: Name, headline, bio, avatar, conditional "Open to Work" badge
 * - Action buttons: "View Projects", conditional "View CV" (opens in new tab)
 * - Social links row (GitHub, LinkedIn, Twitter/X, Website)
 * - Featured Projects grid
 * - Direct #contact section with mailto:{contact_email}
 * - Single <h1> per page for accessibility and SEO
 * - Structured data (JSON-LD Person schema)
 */
export default async function HomePage() {
  const profile = await getProfile();
  const publishedProjects = await getPublishedProjects();

  const fullName = profile?.full_name || "Software Engineer";
  const headline = profile?.headline || "Building modern, scalable web applications and intuitive interfaces.";
  const bio = profile?.bio;
  const avatarUrl = profile?.avatar_url;
  const cvUrl = profile?.cv_pdf_url;
  const contactEmail = profile?.contact_email;
  const isOpenToWork = profile?.open_to_work;
  const social = profile?.social_links || {};

  // Filter featured projects; fallback to all published projects if none marked featured
  const featuredProjects = publishedProjects.filter((p) => p.is_featured);
  const displayProjects =
    featuredProjects.length > 0
      ? featuredProjects
      : publishedProjects.slice(0, 4);

  // Schema.org Person JSON-LD [PRD 8]
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: fullName,
    jobTitle: headline,
    description: bio || headline,
    url: getSiteUrl(),
    ...(avatarUrl ? { image: avatarUrl } : {}),
    ...(contactEmail ? { email: `mailto:${contactEmail}` } : {}),
    sameAs: Object.values(social).filter(Boolean),
  };

  return (
    <div className="flex flex-col gap-20 sm:gap-28 pb-20">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      {/* 1. Hero & Profile Section */}
      <section
        id="hero"
        aria-label="Profile Hero"
        className="relative pt-12 sm:pt-20 lg:pt-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col-reverse lg:flex-row items-start lg:items-center justify-between gap-10 lg:gap-14">
            {/* Left Column: Text & CTAs */}
            <div className="flex-1 space-y-6">
              {/* Conditional Open to Work Badge [PRD 4.1 PUB-01] */}
              {isOpenToWork && (
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span>Available for new opportunities</span>
                </div>
              )}

              {/* Single <h1> on this page [Ticket T-16/T-17 DoD] */}
              <div className="space-y-2">
                <p className="text-sm font-semibold uppercase tracking-wider text-primary">
                  Hello, I am
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
                  {fullName}
                </h1>
              </div>

              {/* Headline */}
              <p className="text-lg sm:text-xl font-medium text-foreground/90 max-w-2xl leading-relaxed">
                {headline}
              </p>

              {/* Bio summary */}
              {bio && (
                <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed">
                  {bio}
                </p>
              )}

              {/* Action Buttons: View Projects, View CV, Contact [PRD 4.1 PUB-01, PUB-04] */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="#featured-projects"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
                >
                  <span>View Projects</span>
                  <ArrowDown className="h-4 w-4" />
                </Link>

                {/* Conditional View CV Button (Hidden if cvUrl is empty) [PRD 4.1 PUB-04] */}
                {cvUrl && (
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground shadow-sm hover:bg-muted transition-colors"
                  >
                    <span>View CV</span>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                  </a>
                )}

                {/* Direct Contact Button */}
                {contactEmail && (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-input bg-background px-5 text-sm font-semibold text-foreground hover:bg-muted transition-colors"
                  >
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>Get in Touch</span>
                  </a>
                )}
              </div>

              {/* Social Profiles Row */}
              <div className="flex items-center gap-3 pt-3">
                <span className="text-xs font-medium text-muted-foreground">
                  Connect:
                </span>

                {social.github && (
                  <a
                    href={social.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shadow-sm"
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
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shadow-sm"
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
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shadow-sm"
                    aria-label="Twitter / X Profile"
                  >
                    <XTwitterIcon className="h-4 w-4" />
                  </a>
                )}

                {social.website && (
                  <a
                    href={social.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground transition-colors shadow-sm"
                    aria-label="Personal Website"
                  >
                    <Globe className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Right Column: Avatar Image */}
            {avatarUrl && (
              <div className="relative shrink-0">
                <div className="relative h-40 w-40 sm:h-52 sm:w-52 lg:h-64 lg:w-64 overflow-hidden rounded-3xl border-2 border-border shadow-2xl bg-card">
                  <Image
                    src={avatarUrl}
                    alt={fullName}
                    fill
                    unoptimized
                    priority
                    sizes="(max-width: 640px) 160px, (max-width: 1024px) 208px, 256px"
                    className="object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Featured Projects Section */}
      <section
        id="featured-projects"
        aria-label="Featured Projects"
        className="scroll-mt-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-border/60 pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <Sparkles className="h-4 w-4" />
                <span>Portfolio</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Featured Projects
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Selected applications, open source work, and case studies.
              </p>
            </div>

            {publishedProjects.length > 0 && (
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-primary transition-colors group self-start sm:self-auto"
              >
                <span>View all ({publishedProjects.length}) projects</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
          </div>

          {/* Projects Grid or Empty State */}
          {displayProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {displayProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No featured projects yet"
              description="Published projects marked as featured will appear here."
            />
          )}

          {/* Bottom Link to Full Catalog */}
          {publishedProjects.length > displayProjects.length && (
            <div className="text-center pt-4">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-2.5 text-xs font-semibold text-foreground shadow-sm hover:bg-muted transition-colors"
              >
                <FolderKanban className="h-4 w-4 text-muted-foreground" />
                <span>Explore all {publishedProjects.length} projects</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 3. About Section */}
      {bio && (
        <section
          id="about"
          aria-label="About Me"
          className="scroll-mt-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-border/70 bg-card p-8 sm:p-12 shadow-sm space-y-6">
              <div className="space-y-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Background
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                  About Me
                </h2>
              </div>

              <div className="text-sm sm:text-base leading-relaxed text-muted-foreground space-y-4 max-w-3xl">
                <p className="whitespace-pre-line">{bio}</p>
              </div>

              {/* Quick Details Chips */}
              <div className="flex flex-wrap gap-2 pt-2">
                {isOpenToWork && (
                  <span className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    &bull; Open for Remote / Contract / Full-time roles
                  </span>
                )}
                {contactEmail && (
                  <span className="rounded-xl border border-border bg-muted/40 px-3 py-1 text-xs font-medium text-foreground">
                    &bull; Preferred contact: {contactEmail}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. Contact Section with mailto: [PRD 4.1 PUB-05] */}
      <section
        id="contact"
        aria-label="Contact Section"
        className="scroll-mt-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-br from-card via-card to-muted/30 p-8 sm:p-14 text-center shadow-sm">
            <div className="mx-auto max-w-xl space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-2">
                <Mail className="h-6 w-6" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Let&apos;s Work Together
              </h2>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Whether you have an upcoming project, are interested in hiring,
                or simply want to exchange ideas, my inbox is always open.
              </p>

              {/* Direct Mailto Button [PRD 4.1 PUB-05] */}
              {contactEmail ? (
                <div className="pt-4">
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-8 text-sm font-semibold text-primary-foreground shadow hover:bg-primary/90 transition-colors"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Say Hello ({contactEmail})</span>
                  </a>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic pt-2">
                  Contact email will be displayed here once set in the admin profile.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
