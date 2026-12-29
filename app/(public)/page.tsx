import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Cpu,
  Globe,
  Layers,
  Layout,
  Mail,
  MapPin,
  Palette,
  PenTool,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
} from "lucide-react";
import { cn } from "cn";
import { getProfile, getPublishedProjects } from "@/lib/data/queries";
import { EmptyState } from "@/components/public/empty-state";
import {
  GithubIcon,
  LinkedinIcon,
  XTwitterIcon,
} from "@/components/public/icons";
import { Reveal } from "@/components/motion/reveal";
import { buttonVariants } from "@/components/ui/button";
import { getCanonicalUrl, getSiteUrl } from "@/lib/seo/config";

/**
 * Dynamic metadata for public homepage [PRD v2.0 Section 8]
 */
export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile();
  const fullName = profile?.full_name || "Muhammad Wijaya";
  const title = profile?.headline
    ? `${fullName} | ${profile.headline}`
    : `${fullName} - Portfolio`;
  const description =
    profile?.bio ||
    profile?.headline ||
    "Personal portfolio, web design, and engineering case studies.";
  const canonical = getCanonicalUrl("/");
  const ogImageUrl = getCanonicalUrl("/opengraph-image");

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

const TOC_ITEMS = [
  { num: "01", label: "ABOUT ME", href: "#about" },
  { num: "02", label: "SERVICES", href: "#services" },
  { num: "03", label: "SKILLS", href: "#tools" },
  { num: "04", label: "SELECTED WORK", href: "#projects" },
  { num: "05", label: "TESTIMONIALS", href: "#testimonials" },
  { num: "06", label: "CONTACT", href: "#contact" },
];

const SERVICES_LIST = [
  {
    title: "FULLSTACK DEVELOPMENT",
    desc: "End-to-end web apps from UI to database",
    Icon: Layers,
  },
  {
    title: "FRONTEND ENGINEERING",
    desc: "Fast, responsive & accessible interfaces",
    Icon: Layout,
  },
  {
    title: "BACKEND & APIS",
    desc: "Scalable REST/GraphQL services & auth",
    Icon: Code2,
  },
  {
    title: "UI/UX & SYSTEMS",
    desc: "Design systems with clean component craft",
    Icon: PenTool,
  },
  {
    title: "PERFORMANCE & SEO",
    desc: "Optimized Core Web Vitals & static delivery",
    Icon: Palette,
  },
  {
    title: "MAINTENANCE",
    desc: "Ongoing support, testing & reliability",
    Icon: Wrench,
  },
];

const TOOLS_LIST = [
  { name: "Next.js", mark: "N" },
  { name: "TypeScript", mark: "TS" },
  { name: "Tailwind", mark: "TW" },
  { name: "React", mark: "Re" },
  { name: "Node.js", mark: "Nd" },
  { name: "PostgreSQL", mark: "PG" },
];

const TESTIMONIALS_LIST = [
  {
    quote:
      "Muhammad engineered our entire platform from frontend UI to backend APIs—delivering clean, reliable code on schedule.",
    author: "Riya Shah",
    role: "Founder, Auréa Studio",
    initials: "RS",
  },
  {
    quote:
      "Strong fullstack ownership and great attention to performance. Working together felt effortless from day one.",
    author: "Karan Malhotra",
    role: "Engineering Lead, FitZone",
    initials: "KM",
  },
];

/**
 * Editorial Dark Luxury Portfolio Homepage [PRD v2.0 + Template Layout]
 * - Monumental condensed "PORTFOLIO" cover overlapping center portrait (FOTO-DUMMY.png)
 * - Left: Creative Web Designer + bio + cursive signature + spaced uppercase name
 * - Right: Tagline + Location + View CV / Projects links
 * - Table of Contents numbered index box
 * - Selected Projects 4-column grid (01..04)
 * - Services | Tools I Use | Testimonials 3-column band
 * - Let's Create Something Amazing contact card (#contact)
 */
export default async function HomePage() {
  const profile = await getProfile();
  const publishedProjects = await getPublishedProjects();

  const fullName = profile?.full_name || "Muhammad Wijaya";
  const bio =
    profile?.bio ||
    "I design and build modern, high-converting websites that blend creativity with strategy to help brands stand out and grow.";
  const avatarUrl = profile?.avatar_url || "/images/profile/FOTO-DUMMY.png";
  const cvUrl = profile?.cv_pdf_url;
  const contactEmail = profile?.contact_email || "hello@muhammadwijaya.com";
  const social = profile?.social_links || {};

  const featuredProjects = publishedProjects.filter((p) => p.is_featured);
  const displayProjects = (
    featuredProjects.length > 0 ? featuredProjects : publishedProjects
  ).slice(0, 4);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: fullName,
    jobTitle: profile?.headline || "Creative Web Designer & Developer",
    description: bio,
    url: getSiteUrl(),
    image: avatarUrl,
    ...(contactEmail ? { email: `mailto:${contactEmail}` } : {}),
    sameAs: Object.values(social).filter(Boolean),
  };

  return (
    <div className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      {/* 1. Editorial Magazine Cover Hero (Full-Viewport Section 1 on md+) */}
      <section
        id="about"
        aria-label="Profile Hero"
        className="flex flex-col justify-center border-b border-border py-8 sm:py-10 md:min-h-[calc(100svh-4rem)] md:snap-start md:snap-always"
      >
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
          {/* Monumental Display Title (scales down cleanly to fit 360px mobile without overflow) */}
          <h1 className="font-heading text-center text-[clamp(3.15rem,16vw,12.5rem)] font-bold uppercase leading-[0.84] tracking-[-0.02em] text-accent select-none">
            <span className="sr-only">{fullName} — </span>PORTFOLIO
          </h1>

          {/* 3-Column Cover Composition with Center Portrait overlapping the wordmark */}
          <div className="relative z-10 -mt-3 grid grid-cols-1 items-end gap-6 sm:-mt-10 sm:gap-8 md:-mt-20 md:grid-cols-12">
            {/* Left: Role + Bio + Signature */}
            <div className="order-2 space-y-3 sm:space-y-5 md:order-1 md:col-span-4 md:pb-4">
              <div className="space-y-0.5 sm:space-y-1">
                <p className="font-heading text-3xl font-bold uppercase leading-[0.94] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                  FULLSTACK
                </p>
                <p className="font-heading text-3xl font-bold uppercase leading-[0.94] tracking-tight text-accent sm:text-5xl lg:text-6xl">
                  DEV
                </p>
              </div>

              <p className="max-w-[36ch] text-sm leading-relaxed text-muted-foreground sm:text-lg">
                {bio}
              </p>

              <div className="space-y-1 pt-1 sm:pt-2">
                <p className="font-[family-name:var(--ds-font-signature)] text-3xl text-accent sm:text-5xl">
                  {fullName}
                </p>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground sm:text-sm sm:tracking-[0.3em]">
                  {fullName}
                </p>
              </div>
            </div>

            {/* Center: Portrait Photo (FOTO-DUMMY.png, LCP priority image) */}
            <div className="order-1 flex justify-center md:order-2 md:col-span-4">
              <div className="relative aspect-[3/4] w-full max-w-[230px] overflow-hidden border border-border/60 bg-background sm:max-w-[330px] lg:max-w-[375px]">
                <Image
                  src={avatarUrl}
                  alt={fullName}
                  fill
                  unoptimized
                  priority
                  sizes="(max-width: 640px) 230px, (max-width: 1024px) 330px, 375px"
                  className="object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background via-background/60 to-transparent sm:h-24"
                />
              </div>
            </div>

            {/* Right: Editorial Statement + Location + Actions */}
            <div className="order-3 space-y-4 sm:space-y-5 md:col-span-4 md:pb-4 md:text-right">
              <div className="space-y-2">
                <div
                  aria-hidden="true"
                  className="h-0.5 w-10 bg-accent md:ml-auto"
                />
                <p className="font-heading text-xl font-bold uppercase leading-snug tracking-wide text-foreground sm:text-2xl lg:text-3xl">
                  SYSTEMS THAT SCALE.
                  <br />
                  CODE THAT PERFORMS.
                </p>
              </div>

              <div className="inline-flex items-start gap-2 text-xs uppercase tracking-[0.16em] text-muted-foreground sm:gap-2.5 sm:text-sm sm:tracking-[0.18em] md:ml-auto md:justify-end">
                <MapPin
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-accent sm:size-5"
                />
                <span className="text-left md:text-right">
                  BASED IN INDONESIA
                  <br />
                  AVAILABLE WORLDWIDE
                </span>
              </div>

              <div className="flex flex-wrap gap-3 pt-1 md:justify-end">
                <Link
                  href="/projects"
                  className={buttonVariants({ variant: "default", size: "default" })}
                >
                  <span>View Work</span>
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                {cvUrl && (
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({
                      variant: "outline",
                      size: "default",
                    })}
                  >
                    <span>View CV</span>
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Table of Contents Editorial Index (Full-Viewport Section 2 on md+) */}
      <section
        aria-label="Table of Contents"
        className="flex flex-col justify-center border-b border-border py-10 sm:py-12 md:min-h-[calc(100svh-4rem)] md:snap-start md:snap-always"
      >
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden border border-input bg-card p-5 sm:p-10 lg:p-16">
              <div className="grid grid-cols-1 items-center gap-6 sm:gap-10 lg:grid-cols-12">
                {/* Left Column */}
                <div className="space-y-3 sm:space-y-5 lg:col-span-4">
                  <h2 className="font-heading text-3xl font-bold uppercase leading-[0.95] tracking-tight text-accent sm:text-5xl lg:text-6xl">
                    TABLE OF
                    <br />
                    CONTENTS
                  </h2>
                  <div className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground sm:gap-3 sm:text-lg">
                    <Sparkles
                      aria-hidden="true"
                      className="mt-1 size-4 shrink-0 text-accent sm:size-5"
                    />
                    <p>
                      Explore my work, skills, and creative process that turns
                      ideas into meaningful digital experiences.
                    </p>
                  </div>
                </div>

                {/* Center Numbered Links (01..06) */}
                <nav
                  aria-label="Page sections"
                  className="relative grid grid-cols-1 gap-x-10 gap-y-2 sm:grid-cols-2 sm:gap-x-12 sm:gap-y-4 lg:col-span-6"
                >
                  {TOC_ITEMS.map((item) => (
                    <a
                      key={item.num}
                      href={item.href}
                      className="group flex min-h-12 items-center gap-4 border-b border-border py-2.5 transition-colors hover:border-accent sm:min-h-14 sm:gap-5 sm:py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="font-heading text-2xl font-bold text-accent tabular-nums sm:text-4xl">
                        {item.num}
                      </span>
                      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors group-hover:text-accent sm:text-base sm:tracking-[0.2em]">
                        {item.label}
                      </span>
                    </a>
                  ))}
                </nav>

                {/* Right Decorative Accent Motif */}
                <div
                  aria-hidden="true"
                  className="hidden items-center justify-end opacity-60 lg:col-span-2 lg:flex"
                >
                  <div className="flex size-32 items-center justify-center border border-border bg-background/60">
                    <Sparkles className="size-14 text-accent" />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Selected Projects (Full-Viewport Section 3 on md+) */}
      <section
        id="projects"
        aria-labelledby="selected-projects-heading"
        className="flex flex-col justify-center border-b border-border py-10 sm:py-12 md:min-h-[calc(100svh-4rem)] md:snap-start md:snap-always"
      >
        <div className="mx-auto w-full max-w-[1280px] space-y-6 px-4 sm:space-y-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap sm:gap-6">
            <h2
              id="selected-projects-heading"
              className="font-heading text-2xl font-bold uppercase tracking-wide text-foreground sm:shrink-0 sm:text-4xl lg:text-5xl"
            >
              SELECTED PROJECTS
            </h2>
            <div aria-hidden="true" className="hidden h-px flex-1 bg-border sm:block" />
            <Link
              href="/projects"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-accent transition-colors hover:text-foreground sm:text-sm sm:tracking-[0.18em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>VIEW ALL PROJECTS</span>
              <ArrowRight aria-hidden="true" className="size-4 sm:size-5" />
            </Link>
          </div>

          {displayProjects.length === 0 ? (
            <EmptyState
              title="No projects yet"
              description="Add published projects in data/projects.ts to showcase your work here."
              actionHref="/projects"
              actionLabel="Browse Projects"
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4">
              {displayProjects.map((project, index) => {
                const numLabel = String(index + 1).padStart(2, "0");
                return (
                  <Reveal key={project.id} staggerIndex={index}>
                    <Link
                      href={`/projects/${project.slug}`}
                      className="group block space-y-3 sm:space-y-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      {/* Thumbnail Preview Slot */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden border border-input bg-card transition-all [transition-duration:var(--motion-duration-hover)] sm:aspect-[4/3] group-hover:-translate-y-1 group-hover:border-accent">
                        {project.thumbnail_url ? (
                          <Image
                            src={project.thumbnail_url}
                            alt={project.title}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-card via-card to-muted p-4 sm:p-5">
                            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                              {project.category || "Case Study"}
                            </span>
                            <p className="font-heading text-xl font-bold uppercase leading-tight text-accent sm:text-3xl">
                              {project.title}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Number + Title + Category */}
                      <div className="flex items-start gap-3 sm:gap-3.5">
                        <span className="font-heading text-2xl font-bold leading-none text-accent tabular-nums sm:text-3xl">
                          {numLabel}
                        </span>
                        <div className="min-w-0 space-y-0.5 sm:space-y-1">
                          <h3 className="font-heading truncate text-base font-bold uppercase tracking-wide text-foreground transition-colors group-hover:text-accent sm:text-xl">
                            {project.title}
                          </h3>
                          <p className="truncate text-xs text-muted-foreground sm:text-sm">
                            {project.category || "Fullstack App"}
                          </p>
                          {project.tech_stack[0] && (
                            <p className="truncate text-xs text-muted-foreground/80 sm:text-sm">
                              {project.tech_stack.slice(0, 2).join(" • ")}
                            </p>
                          )}
                        </div>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. Services | Tools I Use | Testimonials (Full-Viewport Section 4 on md+) */}
      <section
        aria-label="Services, Tools, and Testimonials"
        className="flex flex-col justify-center border-b border-border py-10 sm:py-12 md:min-h-[calc(100svh-4rem)] md:snap-start md:snap-always"
      >
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Services */}
              <div id="services" className="space-y-5 sm:space-y-6 lg:col-span-4">
                <div className="flex items-center gap-3 border-b border-border pb-3 sm:pb-4">
                  <h2 className="font-heading text-2xl font-bold uppercase tracking-wide text-accent sm:text-4xl">
                    SERVICES
                  </h2>
                  <Sparkles
                    aria-hidden="true"
                    className="size-5 text-accent"
                  />
                </div>

                <ul className="space-y-3.5 sm:space-y-4">
                  {SERVICES_LIST.map(({ title, desc, Icon }) => (
                    <li key={title} className="flex items-start gap-3 sm:gap-3.5">
                      <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center border border-input bg-card text-accent sm:size-10">
                        <Icon aria-hidden="true" className="size-4 sm:size-5" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="font-heading text-sm font-bold uppercase tracking-wider text-foreground sm:text-lg">
                          {title}
                        </p>
                        <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tools I Use */}
              <div id="tools" className="space-y-5 sm:space-y-6 lg:col-span-4">
                <div className="flex items-center gap-3 border-b border-border pb-3 sm:pb-4">
                  <h2 className="font-heading text-2xl font-bold uppercase tracking-wide text-accent sm:text-4xl">
                    TOOLS I USE
                  </h2>
                  <Cpu aria-hidden="true" className="size-5 text-accent" />
                </div>

                <div className="grid grid-cols-3 gap-x-3 gap-y-6 pt-1 sm:gap-x-5 sm:gap-y-8 sm:pt-2">
                  {TOOLS_LIST.map((tool) => (
                    <div
                      key={tool.name}
                      className="flex flex-col items-center gap-2 text-center sm:gap-2.5"
                    >
                      <div className="flex size-14 items-center justify-center rounded-full border border-input bg-card font-heading text-lg font-bold text-accent sm:size-20 sm:text-2xl">
                        {tool.mark}
                      </div>
                      <span className="text-xs font-medium text-muted-foreground sm:text-sm">
                        {tool.name}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2.5 border-t border-border pt-4 text-xs text-muted-foreground sm:pt-5 sm:text-sm">
                  <ShieldCheck
                    aria-hidden="true"
                    className="size-4 shrink-0 text-accent sm:size-5"
                  />
                  <span>Clean, accessible, production-ready code.</span>
                </div>
              </div>

              {/* Testimonials */}
              <div id="testimonials" className="space-y-5 sm:space-y-6 lg:col-span-4">
                <div className="flex items-center gap-3 border-b border-border pb-3 sm:pb-4">
                  <h2 className="font-heading text-2xl font-bold uppercase tracking-wide text-accent sm:text-4xl">
                    TESTIMONIALS
                  </h2>
                  <Terminal
                    aria-hidden="true"
                    className="size-5 text-accent"
                  />
                </div>

                <div className="space-y-5 sm:space-y-7">
                  {TESTIMONIALS_LIST.map((item) => (
                    <blockquote
                      key={item.author}
                      className="flex items-start gap-3.5 border-b border-border pb-5 last:border-b-0 last:pb-0 sm:gap-4 sm:pb-6"
                    >
                      <div
                        aria-hidden="true"
                        className="flex size-11 shrink-0 items-center justify-center rounded-full border border-input bg-muted font-heading text-sm font-bold text-accent sm:size-14 sm:text-base"
                      >
                        {item.initials}
                      </div>
                      <div className="space-y-2 sm:space-y-2.5">
                        <p className="text-sm leading-relaxed text-foreground sm:text-base">
                          {item.quote}
                        </p>
                        <footer className="text-xs text-muted-foreground sm:text-sm">
                          <span className="font-semibold text-foreground">
                            — {item.author}
                          </span>
                          <br />
                          <span>{item.role}</span>
                        </footer>
                      </div>
                    </blockquote>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Contact Banner (Full-Viewport Section 5 paired with Footer on md+) */}
      <section
        id="contact"
        aria-label="Contact Section"
        className="flex flex-col justify-center py-10 sm:py-12 md:min-h-[calc(100svh-8.5rem)] md:snap-start md:snap-always"
      >
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="border border-input bg-card p-5 sm:p-12 lg:p-16">
            <div className="grid grid-cols-1 items-center gap-6 sm:gap-10 lg:grid-cols-12">
              {/* Left Headline */}
              <div className="lg:col-span-5">
                <h2 className="font-heading text-3xl font-bold uppercase leading-[0.95] tracking-tight text-accent sm:text-5xl lg:text-6xl">
                  LET&apos;S CREATE
                  <br />
                  SOMETHING AMAZING
                </h2>
              </div>

              {/* Center Contact Details */}
              <div className="space-y-2.5 text-sm sm:space-y-3 sm:text-lg lg:col-span-4">
                {contactEmail && (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="flex min-h-11 items-center gap-2.5 text-foreground transition-colors hover:text-accent sm:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Mail
                      aria-hidden="true"
                      className="size-4 shrink-0 text-accent sm:size-5"
                    />
                    <span className="break-all sm:truncate">{contactEmail}</span>
                  </a>
                )}

                {social.website && (
                  <a
                    href={social.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center gap-2.5 text-muted-foreground transition-colors hover:text-foreground sm:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Globe
                      aria-hidden="true"
                      className="size-4 shrink-0 text-accent sm:size-5"
                    />
                    <span className="break-all sm:truncate">{social.website}</span>
                  </a>
                )}

                <div className="flex items-center gap-2.5 text-muted-foreground sm:gap-3">
                  <MapPin
                    aria-hidden="true"
                    className="size-4 shrink-0 text-accent sm:size-5"
                  />
                  <span>Indonesia</span>
                </div>
              </div>

              {/* Right Social Connect */}
              <div className="space-y-3 sm:space-y-4 lg:col-span-3 lg:text-right">
                <p className="font-heading text-sm font-bold uppercase tracking-widest text-foreground sm:text-lg">
                  LET&apos;S CONNECT
                </p>
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 lg:justify-end">
                  {social.linkedin && (
                    <a
                      href={social.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="LinkedIn Profile"
                      className="inline-flex size-11 items-center justify-center rounded-full border border-input bg-background text-accent transition-colors hover:border-accent hover:bg-accent hover:text-accent-foreground sm:size-14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <LinkedinIcon className="size-4 sm:size-5" />
                    </a>
                  )}
                  {social.github && (
                    <a
                      href={social.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="GitHub Profile"
                      className="inline-flex size-11 items-center justify-center rounded-full border border-input bg-background text-accent transition-colors hover:border-accent hover:bg-accent hover:text-accent-foreground sm:size-14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <GithubIcon className="size-4 sm:size-5" />
                    </a>
                  )}
                  {(social.twitter || social.x) && (
                    <a
                      href={social.twitter || social.x}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="X / Twitter Profile"
                      className="inline-flex size-11 items-center justify-center rounded-full border border-input bg-background text-accent transition-colors hover:border-accent hover:bg-accent hover:text-accent-foreground sm:size-14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <XTwitterIcon className="size-4 sm:size-5" />
                    </a>
                  )}
                  {contactEmail && (
                    <a
                      href={`mailto:${contactEmail}`}
                      aria-label="Send Email"
                      className={cn(
                        "inline-flex size-11 items-center justify-center rounded-full border border-input bg-background text-accent transition-colors hover:border-accent hover:bg-accent hover:text-accent-foreground sm:size-14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      )}
                    >
                      <Mail aria-hidden="true" className="size-4 sm:size-5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
