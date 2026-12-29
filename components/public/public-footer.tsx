import type { Profile } from "@/types/portfolio";

interface PublicFooterProps {
  profile: Profile | null;
  year?: number;
}

/**
 * Editorial Minimal Footer [PRD v2.0 + Template]
 */
export function PublicFooter({ profile, year = 2026 }: PublicFooterProps) {
  const fullName = profile?.full_name || "Muhammad Wijaya";

  return (
    <footer className="border-t border-border bg-background py-6 text-center">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground">
          &copy; {year} {fullName}. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
