import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Mail,
  FolderKanban,
  Globe,
} from "lucide-react";
import { cn } from "cn";
import { getProfile, getPublishedProjects } from "@/lib/data/queries";
import { ProjectCard } from "@/components/public/project-card";
import { EmptyState } from "@/components/public/empty-state";
import {
  GithubIcon,
  LinkedinIcon,
  XTwitterIcon,
} from "@/components/public/icons";
import { Reveal } from "@/components/motion/reveal";
import { StatusBadge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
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
 * Public Editorial Homepage Component [PRD 4.1 PUB-01, PUB-04, PUB-05, Ticket T-17, T-20, T-25]
 * - Pattern: Minimal Single Column (Hero -> Featured Projects -> #contact)
 * - Asymmetric 12-column editorial grid (max-width 1200px, gap 2rem, radius 0px, light mode only)
 * - Display <h1> in Archivo with bounded measure + progressive text-wrap: balance
 * - Body copy in Space Grotesk (>= 16px, line-height 1.625, 65-75ch)
 * - Reserved square avatar slot with priority ONLY on this LCP image (CLS < 0.1)
 * - Conditional Open to Work badge and conditional View CV button
 * - Tagged ISR cache preserved (getProfile / getPublishedProjects without cookies/headers)
 */
export default async function HomePage() {
  const profile = await getProfile();
  const publishedProjects = await getPublishedProjects();

  const fullName = profile?.full_name || "Software Engineer";
  const headline =
    profile?.headline ||
    "Building modern, scalable web applications and intuitive interfaces.";
  const bio = profile?.bio;
  const avatarUrl = profile?.avatar_url;
  const cvUrl = profile?.cv_pdf_url;
  const contactEmail = profile?.contact_email;
  const isOpenToWork = profile?.open_to_work;
  const social = profile?.social_links || {};

  // Filter featured projects; fallback to top 4 published projects if none marked featured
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

  const hasSocialLinks = Boolean(
    social.github ||
      social.linkedin ||
      social.twitter ||
      social.x ||
      social.website
  );

  return (
    <div className="flex flex-col gap-16 sm:gap-24 pb-20">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      {/* 1. Asymmetric 12-Column Editorial Hero */}
      <section
        id="hero"
        aria-label="Profile Hero"
        className="border-b border-border bg-card py-12 sm:py-16 lg:py-24"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Text Column (7 cols with avatar, 10 cols without) */}
            <div
              className={cn(
                "space-y-6 order-2 md:order-1",
                avatarUrl ? "md:col-span-7" : "md:col-span-10"
              )}
            >
              {/* Conditional Open to Work Badge [PRD 4.1 PUB-01] */}
              {isOpenToWork && (
                <div>
                  <StatusBadge status="open-to-work" />
                </div>
              )}

              {/* Single <h1> per page: Archivo bold, bounded measure, progressive text-wrap: balance */}
              <div className="space-y-3">
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Portfolio &amp; Engineering
                </p>
                <h1 className="font-heading max-w-[20ch] text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.08] [text-wrap:balance]">
                  {fullName}
                </h1>
              </div>

              {/* Headline */}
              <p className="text-xl sm:text-2xl font-medium text-foreground max-w-[46ch] leading-snug">
                {headline}
              </p>

              {/* Concise Bio */}
              {bio && (
                <p className="text-base text-muted-foreground max-w-[65ch] leading-relaxed whitespace-pre-line">
                  {bio}
                </p>
              )}

              {/* Primary & Secondary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="#featured-projects"
                  className={buttonVariants({ variant: "default", size: "lg" })}
                >
                  <span>View Projects</span>
                  <ArrowDown aria-hidden="true" className="size-4" />
                </Link>

                {/* Conditional View CV Button (hidden when empty) [PRD 4.1 PUB-04] */}
                {cvUrl && (
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      size: "lg",
                    })}
                  >
                    <span>View CV</span>
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </a>
                )}

                {contactEmail && (
                  <a
                    href={`mailto:${contactEmail}`}
                    className={buttonVariants({
                      variant: "accent",
                      size: "lg",
                    })}
                  >
                    <Mail aria-hidden="true" className="size-4" />
                    <span>Contact Me</span>
                  </a>
                )}
              </div>

              {/* Social Links Row (>= 44x44px touch targets with 8px gap) */}
              {hasSocialLinks && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <span className="text-sm font-medium text-muted-foreground mr-1">
                    Connect:
                  </span>

                  {social.github && (
                    <a
                      href={social.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub Profile"
                      className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground hover:bg-muted hover:border-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <GithubIcon aria-hidden={true} className="size-4" />
                    </a>
                  )}

                  {social.linkedin && (
                    <a
                      href={social.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn Profile"
                      className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground hover:bg-muted hover:border-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <LinkedinIcon aria-hidden={true} className="size-4" />
                    </a>
                  )}

                  {(social.twitter || social.x) && (
                    <a
                      href={social.twitter || social.x}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Twitter / X Profile"
                      className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground hover:bg-muted hover:border-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <XTwitterIcon aria-hidden={true} className="size-4" />
                    </a>
                  )}

                  {social.website && (
                    <a
                      href={social.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Personal Website"
                      className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground hover:bg-muted hover:border-primary transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <Globe aria-hidden="true" className="size-4" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Avatar Column (5 cols, reserved square container, ONLY LCP image with priority) */}
            {avatarUrl && (
              <div className="md:col-span-5 order-1 md:order-2 flex md:justify-end">
                <div className="relative aspect-square w-full max-w-[260px] sm:max-w-[300px] lg:max-w-[340px] overflow-hidden rounded-none border border-input bg-muted">
                  <Image
                    src={avatarUrl}
                    alt={fullName}
                    fill
                    unoptimized
                    priority
                    sizes="(max-width: 640px) 260px, (max-width: 1024px) 300px, 340px"
                    className="object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Featured Projects Section (12-Column Grid) */}
      <section id="featured-projects" aria-label="Featured Projects">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-border pb-6">
            <div className="space-y-2">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                Selected Work
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                Featured Projects
              </h2>
              <p className="text-base text-muted-foreground max-w-[60ch]">
                Selected applications, open-source engineering, and case studies.
              </p>
            </div>

            {publishedProjects.length > 0 && (
              <Link
                href="/projects"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground hover:text-accent transition-colors [transition-duration:var(--motion-duration-hover)] group self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span>View all ({publishedProjects.length}) projects</span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform [transition-duration:var(--motion-duration-hover)] group-hover:translate-x-1 motion-reduce:transform-none"
                />
              </Link>
            )}
          </div>

          {displayProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              {displayProjects.map((project, index) => (
                <div key={project.id} className="md:col-span-6">
                  <Reveal staggerIndex={index} className="h-full">
                    <ProjectCard project={project} />
                  </Reveal>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No projects yet"
              description="Published projects marked as featured will appear here."
            />
          )}

          {publishedProjects.length > displayProjects.length && (
            <div className="flex justify-center pt-4">
              <Link
                href="/projects"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <FolderKanban aria-hidden="true" className="size-4" />
                <span>Explore all {publishedProjects.length} projects</span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 3. Direct Contact Section with mailto: [PRD 4.1 PUB-05] */}
      <section id="contact" aria-label="Contact Section">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="rounded-none border border-input bg-card p-8 sm:p-12 lg:p-16">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-3">
                <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                  Get in Touch
                </p>
                <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
                  Let&apos;s Work Together
                </h2>
                <p className="text-base text-muted-foreground leading-relaxed max-w-[60ch]">
                  Whether you have an upcoming project, are interested in
                  hiring, or want to discuss engineering ideas, my inbox is open.
                </p>
              </div>

              <div className="md:col-span-5 flex md:justify-end">
                {contactEmail ? (
                  <a
                    href={`mailto:${contactEmail}`}
                    className={cn(
                      buttonVariants({ variant: "accent", size: "lg" }),
                      "w-full md:w-auto justify-center text-base"
                    )}
                  >
                    <Mail aria-hidden="true" className="size-5" />
                    <span className="truncate">{contactEmail}</span>
                  </a>
                ) : (
                  <p className="text-sm text-muted-foreground italic">
                    Contact email will appear here once configured in admin.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
