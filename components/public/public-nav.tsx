"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ArrowUpRight, Mail } from "lucide-react";
import type { Profile } from "@/types/database";

interface PublicNavProps {
  profile: Profile | null;
}

/**
 * Public Responsive Navigation Bar [PRD 4.1 PUB-01, Ticket T-16]
 * - Sticky blurred header
 * - Avatar & brand title
 * - "Open to Work" badge indicator
 * - Desktop nav links & accessible mobile hamburger menu
 * - Tested across 360 px, 768 px, and 1280 px
 */
export function PublicNav({ profile }: PublicNavProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu on ESC
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const fullName = profile?.full_name || "Portfolio";
  const isOpenToWork = profile?.open_to_work;
  const cvUrl = profile?.cv_pdf_url;
  const contactEmail = profile?.contact_email;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/50 bg-background/80 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link
          href="/"
          className="group flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg py-1"
        >
          {profile?.avatar_url ? (
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border shadow-sm">
              <Image
                src={profile.avatar_url}
                alt={fullName}
                fill
                unoptimized
                sizes="36px"
                className="object-cover group-hover:scale-105 transition-transform"
              />
            </div>
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">
              {fullName.charAt(0)}
            </div>
          )}

          <div className="flex flex-col">
            <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors tracking-tight">
              {fullName}
            </span>
            {isOpenToWork && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                </span>
                Open to Work
              </span>
            )}
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Home
          </Link>

          <Link
            href="/projects"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Projects
          </Link>

          <Link
            href="/#about"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            About
          </Link>

          {contactEmail ? (
            <a
              href={`mailto:${contactEmail}`}
              className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Contact</span>
            </a>
          ) : (
            <Link
              href="/#contact"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Contact
            </Link>
          )}

          {cvUrl && (
            <a
              href={cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-muted/40 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
            >
              <span>CV</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-expanded={isMobileMenuOpen}
          aria-label="Toggle Navigation Menu"
          className="flex md:hidden h-9 w-9 items-center justify-center rounded-xl border border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          {isMobileMenuOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Mobile Drawer Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-b border-border/60 bg-background/95 backdrop-blur-md px-4 py-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
          {isOpenToWork && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>Available for new opportunities (Open to Work)</span>
            </div>
          )}

          <nav className="flex flex-col space-y-1 text-sm font-medium">
            <Link
              href="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-foreground hover:bg-muted transition-colors"
            >
              Home
            </Link>

            <Link
              href="/projects"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-foreground hover:bg-muted transition-colors"
            >
              Projects
            </Link>

            <Link
              href="/#about"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-foreground hover:bg-muted transition-colors"
            >
              About
            </Link>

            {contactEmail ? (
              <a
                href={`mailto:${contactEmail}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-foreground hover:bg-muted transition-colors flex items-center justify-between"
              >
                <span>Contact via Email</span>
                <Mail className="h-4 w-4 text-muted-foreground" />
              </a>
            ) : (
              <Link
                href="/#contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-foreground hover:bg-muted transition-colors"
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
                className="mt-2 flex items-center justify-between px-3 py-2 rounded-lg bg-primary/10 text-primary font-semibold text-xs"
              >
                <span>View Curriculum Vitae (PDF)</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
