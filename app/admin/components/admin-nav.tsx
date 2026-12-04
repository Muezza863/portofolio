"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  User,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { LogoutButton } from "./logout-button";

interface AdminNavProps {
  userEmail: string;
}

export function AdminNav({ userEmail }: AdminNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const navRootRef = useRef<HTMLElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        navRootRef.current &&
        !navRootRef.current.contains(event.target as Node)
      ) {
        setMobileMenuOpen(false);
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
  }, [mobileMenuOpen]);

  const navItems = [
    {
      label: "Dashboard",
      href: "/",
      icon: LayoutDashboard,
      active: pathname === "/" || pathname === "/admin",
    },
    {
      label: "Projects",
      href: "/projects",
      icon: FolderKanban,
      active:
        pathname.startsWith("/projects") || pathname.startsWith("/admin/projects"),
    },
    {
      label: "Profile",
      href: "/profile",
      icon: User,
      active:
        pathname.startsWith("/profile") || pathname.startsWith("/admin/profile"),
    },
  ];

  return (
    <header
      ref={navRootRef}
      className="sticky top-0 z-40 border-b border-border bg-background"
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand logo & Desktop Navigation */}
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2.5 text-base font-bold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <div className="flex h-8 w-8 items-center justify-center bg-foreground text-xs font-extrabold tracking-wider text-background">
              CMS
            </div>
            <span>Portfolio Admin</span>
          </Link>

          {/* Desktop Nav Items */}
          <nav aria-label="Admin navigation" className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-2 px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    item.active
                      ? "bg-foreground font-semibold text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Desktop User Profile & Live Link & Logout */}
        <div className="hidden items-center gap-4 md:flex">
          <a
            href={process.env.NEXT_PUBLIC_SITE_URL || "/"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center gap-1.5 border border-input bg-background px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            title="Open live public portfolio website"
          >
            <span>Live Site</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <div className="flex items-center gap-3 border-l border-border pl-4">
            <span className="max-w-[180px] truncate text-xs font-medium text-muted-foreground">
              {userEmail}
            </span>
            <LogoutButton />
          </div>
        </div>

        {/* Mobile: Hamburger Button */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center border border-input bg-background text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-expanded={mobileMenuOpen}
            aria-controls="admin-mobile-menu"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <nav
          id="admin-mobile-menu"
          aria-label="Mobile admin navigation"
          className="border-b border-border bg-background px-4 pt-2 pb-4 md:hidden"
        >
          <div className="space-y-1 py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex min-h-11 items-center gap-3 px-3 py-2.5 text-base font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    item.active
                      ? "bg-foreground font-semibold text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="mt-4 space-y-3 border-t border-border pt-4">
            <div className="px-3 text-xs text-muted-foreground">
              Signed in as{" "}
              <span className="font-semibold text-foreground">{userEmail}</span>
            </div>
            <div className="flex items-center justify-between gap-3 px-3 pt-1">
              <a
                href={process.env.NEXT_PUBLIC_SITE_URL || "/"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-1.5 border border-input px-3 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>View Live Site</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <LogoutButton />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
