"use client";

import { useState } from "react";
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
      active: pathname.startsWith("/projects") || pathname.startsWith("/admin/projects"),
    },
    {
      label: "Profile",
      href: "/profile",
      icon: User,
      active: pathname.startsWith("/profile") || pathname.startsWith("/admin/profile"),
    },
  ];

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand logo & Desktop Navigation */}
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-lg tracking-tight text-foreground"
          >
            <div className="h-7 w-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center text-xs font-black shadow-sm">
              CMS
            </div>
            <span>Portfolio Admin</span>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    item.active
                      ? "bg-accent text-accent-foreground font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Desktop User Profile & Live Link & Logout */}
        <div className="hidden md:flex items-center gap-4">
          <a
            href={process.env.NEXT_PUBLIC_SITE_URL || "/"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors py-1 px-2 rounded border border-border/60 hover:bg-muted/50"
            title="Open live public portfolio website"
          >
            <span>Live Site</span>
            <ExternalLink className="h-3 w-3" />
          </a>

          <div className="flex items-center gap-2 border-l pl-4 border-border/80">
            <span className="text-xs text-muted-foreground font-medium max-w-[180px] truncate">
              {userEmail}
            </span>
            <LogoutButton />
          </div>
        </div>

        {/* Mobile: Hamburger Button */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b bg-background px-4 pt-2 pb-4 shadow-lg animate-in slide-in-from-top-2 duration-200">
          <div className="space-y-1 py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-base font-medium transition-colors ${
                    item.active
                      ? "bg-accent text-accent-foreground font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="mt-4 border-t pt-4 space-y-3">
            <div className="text-xs text-muted-foreground px-3">
              Signed in as <span className="font-medium text-foreground">{userEmail}</span>
            </div>
            <div className="flex items-center justify-between px-3 pt-1">
              <a
                href={process.env.NEXT_PUBLIC_SITE_URL || "/"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <span>View Live Site</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <LogoutButton />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
