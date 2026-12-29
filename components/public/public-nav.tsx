"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight, Mail } from "lucide-react";
import { cn } from "cn";
import { StatusBadge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import type { Profile } from "@/types/portfolio";

interface PublicNavProps {
  profile: Profile | null;
}

/**
 * Public Responsive Navigation Bar [PRD 4.1 PUB-01, Ticket T-24]
 * - Sticky Swiss header (max-width 1200px, radius 0px, no shadows, light mode only)
 * - Desktop & mobile nav links (<= 5 items: Home, Projects, Contact + View CV if available)
 * - Touch targets >= 44x44px (min-h-11 / size-11) with >= 8px gaps
 * - Full keyboard navigation: closes on Esc (returns focus to toggle) or outside click
 * - Preserves browser Back button history cleanly via standard links
 */
export function PublicNav({ profile }: PublicNavProps) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  const fullName = profile?.full_name || "Portfolio";
  const isOpenToWork = profile?.open_to_work;
  const cvUrl = profile?.cv_pdf_url;
  const contactEmail = profile?.contact_email;

  // Close on Esc and return focus to toggle button; close on outside click
  useEffect(() => {
    if (!isMobileMenuOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    }

    function handlePointerDown(e: MouseEvent | TouchEvent) {
      if (
        headerRef.current &&
        !headerRef.current.contains(e.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [isMobileMenuOpen]);

  const isHomeActive = pathname === "/";
  const isProjectsActive = pathname.startsWith("/projects");

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 w-full border-b border-border bg-card"
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link
          href="/"
          onClick={() => setIsMobileMenuOpen(false)}
          className="group inline-flex min-h-11 items-center gap-3 rounded-none py-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          {profile?.avatar_url ? (
            <div className="relative size-9 shrink-0 overflow-hidden rounded-none border border-input bg-muted">
              <Image
                src={profile.avatar_url}
                alt={fullName}
                fill
                unoptimized
                sizes="36px"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex size-9 shrink-0 items-center justify-center rounded-none border border-input bg-primary text-primary-foreground font-heading font-bold text-sm">
              {fullName.charAt(0)}
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <span className="font-heading text-sm sm:text-base font-bold text-foreground group-hover:text-accent transition-colors [transition-duration:var(--motion-duration-hover)] tracking-tight">
              {fullName}
            </span>
            {isOpenToWork && (
              <span className="hidden lg:inline-flex">
                <StatusBadge status="open-to-work" />
              </span>
            )}
          </div>
        </Link>

        {/* Desktop Navigation Links (<= 4 items) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-2 text-sm font-medium"
        >
          <Link
            href="/"
            aria-current={isHomeActive ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center px-3 rounded-none transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              isHomeActive
                ? "text-foreground font-semibold underline underline-offset-8 decoration-2 decoration-accent"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Home
          </Link>

          <Link
            href="/projects"
            aria-current={isProjectsActive ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center px-3 rounded-none transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              isProjectsActive
                ? "text-foreground font-semibold underline underline-offset-8 decoration-2 decoration-accent"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Projects
          </Link>

          {contactEmail ? (
            <a
              href={`mailto:${contactEmail}`}
              className="inline-flex min-h-11 items-center gap-1.5 px-3 rounded-none text-muted-foreground hover:text-foreground transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Mail aria-hidden="true" className="size-4" />
              <span>Contact</span>
            </a>
          ) : (
            <Link
              href="/#contact"
              className="inline-flex min-h-11 items-center px-3 rounded-none text-muted-foreground hover:text-foreground transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Contact
            </Link>
          )}

          {cvUrl && (
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "ml-2"
              )}
            >
              <span>View CV</span>
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          )}

          <div className="ml-2">
            <ThemeToggle />
          </div>
        </nav>

        {/* Mobile Actions: Theme Toggle + Hamburger Toggle (>= 44x44px, 8px gap) */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={
              isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="inline-flex size-11 items-center justify-center rounded-none border border-input bg-card text-foreground transition-colors [transition-duration:var(--motion-duration-hover)] hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation Menu (<= 4 items, 44px touch targets, 8px gaps) */}
      {isMobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="md:hidden border-t border-border bg-card px-4 py-4 space-y-3"
        >
          {isOpenToWork && (
            <div className="pb-1">
              <StatusBadge status="open-to-work" />
            </div>
          )}

          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-2 text-base font-medium"
          >
            <Link
              href="/"
              aria-current={isHomeActive ? "page" : undefined}
              onClick={() => setIsMobileMenuOpen(false)}
              className={cn(
                "flex min-h-11 items-center px-3 rounded-none border transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isHomeActive
                  ? "border-primary bg-primary text-primary-foreground font-semibold"
                  : "border-transparent text-foreground hover:bg-muted"
              )}
            >
              Home
            </Link>

            <Link
              href="/projects"
              aria-current={isProjectsActive ? "page" : undefined}
              onClick={() => setIsMobileMenuOpen(false)}
              className={cn(
                "flex min-h-11 items-center px-3 rounded-none border transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isProjectsActive
                  ? "border-primary bg-primary text-primary-foreground font-semibold"
                  : "border-transparent text-foreground hover:bg-muted"
              )}
            >
              Projects
            </Link>

            {contactEmail ? (
              <a
                href={`mailto:${contactEmail}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-11 items-center justify-between px-3 rounded-none text-foreground hover:bg-muted transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span>Contact</span>
                <Mail
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
              </a>
            ) : (
              <Link
                href="/#contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex min-h-11 items-center px-3 rounded-none text-foreground hover:bg-muted transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Contact
              </Link>
            )}

            {cvUrl && (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  buttonVariants({ variant: "accent", size: "default" }),
                  "w-full justify-between"
                )}
              >
                <span>View CV (PDF)</span>
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
