import { getProfile, getCurrentYear } from "@/lib/data/queries";
import { AmbientBackground } from "@/components/motion/ambient-background";
import { PublicNav } from "@/components/public/public-nav";
import { PublicFooter } from "@/components/public/public-footer";

interface PublicLayoutProps {
  children: React.ReactNode;
}

/**
 * Public Site Layout Component [PRD 2.1, 4.1, Ticket T-16, T-24]
 * Wraps all public pages (domain.com) with:
 * - Accessible skip-to-content link (44px min height, visible focus, radius 0px)
 * - Sticky Swiss navigation header (with Open to Work badge)
 * - Focusable <main id="main-content" tabIndex={-1}> container
 * - Public footer with mailto:{contact_email} and social links
 * - Reads static public profile via getProfile() (static build safe)
 */
export default async function PublicLayout({ children }: PublicLayoutProps) {
  const profile = await getProfile();
  const year = await getCurrentYear();

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      {/* Ambient Animated Background & Cursor Tracker */}
      <AmbientBackground />

      {/* Accessible keyboard skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 inline-flex min-h-11 items-center rounded-none border-2 border-primary bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
      >
        Skip to main content
      </a>

      {/* Sticky Navigation Header */}
      <PublicNav profile={profile} />

      {/* Main Content Area */}
      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex-1 focus:outline-none"
      >
        {children}
      </main>

      {/* Footer */}
      <div className="relative z-10">
        <PublicFooter profile={profile} year={year} />
      </div>
    </div>
  );
}
