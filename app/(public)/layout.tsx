import { getProfile, getCurrentYear } from "@/lib/data/queries";
import { PublicNav } from "@/components/public/public-nav";
import { PublicFooter } from "@/components/public/public-footer";

interface PublicLayoutProps {
  children: React.ReactNode;
}

/**
 * Public Site Layout Component [PRD 2.1, 4.1, Ticket T-16]
 * Wraps all public pages (domain.com) with:
 * - Accessible skip-to-content link
 * - Public navigation header (with Open to Work badge)
 * - Main content container
 * - Public footer with mailto:{contact_email} and social links
 * - Uses cached public profile via getProfile() (no cookies/headers)
 */
export default async function PublicLayout({ children }: PublicLayoutProps) {
  const profile = await getProfile();
  const year = await getCurrentYear();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Accessible keyboard skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-xl focus:shadow-lg focus:font-medium focus:text-xs focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Navigation Header */}
      <PublicNav profile={profile} />

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 focus:outline-none">
        {children}
      </main>

      {/* Footer */}
      <PublicFooter profile={profile} year={year} />
    </div>
  );
}
