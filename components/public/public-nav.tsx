"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight, Mail } from "lucide-react";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import type { Profile } from "@/types/portfolio";

interface PublicNavProps {
  profile: Profile | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MW";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Editorial Sticky Navigation Bar [PRD v2.0]
 * - Matches template top header: Monogram + Role title on left, hairline + year + nav + ThemeToggle on right
 * - Touch targets >= 44x44px, closes on Esc or outside click
 */
export function PublicNav({ profile }: PublicNavProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const navContainerRef = useRef<HTMLElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  const fullName = profile?.full_name || "Muhammad Wijaya";
  const initials = getInitials(fullName);
  const cvUrl = profile?.cv_pdf_url;
  const contactEmail = profile?.contact_email;

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [isMobileMenuOpen]);

  const isHomeActive = pathname === "/";
  const isProjectsActive = pathname.startsWith("/projects");

  return (
    <header
      ref={navContainerRef}
      className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-sm"
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Monogram + Two-Line Role */}
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-3 rounded-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span
            aria-hidden="true"
            className="font-heading text-2xl font-bold tracking-tighter text-accent"
          >
            {initials}
          </span>
          <span className="hidden sm:flex flex-col text-[10px] font-semibold uppercase tracking-[0.18em] leading-tight text-muted-foreground">
            <span>Fullstack Dev</span>
            <span>&amp; Web Engineer</span>
          </span>
        </Link>

        {/* Center Editorial Hairline + Year */}
        <div className="hidden lg:flex flex-1 items-center gap-4 px-4">
          <div className="h-px flex-1 bg-border" aria-hidden="true" />
          <span className="font-heading text-sm tracking-[0.2em] text-muted-foreground">
            2026
          </span>
        </div>

        {/* Desktop Nav Links + Theme Toggle */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 text-xs font-semibold uppercase tracking-widest"
        >
          <Link
            href="/"
            aria-current={isHomeActive ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center px-3 rounded-none transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              isHomeActive
                ? "text-accent underline underline-offset-8 decoration-2 decoration-accent"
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
                ? "text-accent underline underline-offset-8 decoration-2 decoration-accent"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Projects
          </Link>

          <Link
            href="/#contact"
            className="inline-flex min-h-11 items-center px-3 rounded-none text-muted-foreground hover:text-foreground transition-colors [transition-duration:var(--motion-duration-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Contact
          </Link>

          {cvUrl && (
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "ml-1 text-xs uppercase tracking-wider"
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

        {/* Mobile Actions */}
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

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          className="md:hidden border-t border-border bg-card px-4 py-4 space-y-3"
        >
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
