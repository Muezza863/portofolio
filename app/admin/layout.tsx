import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { assertAdminOrRedirect } from "@/lib/supabase/admin";
import { LogoutButton } from "./components/logout-button";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Dashboard | Portfolio CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const adminPathname = headersList.get("x-admin-pathname");
  const isLoginPage = adminPathname === "/login";

  // If on login page, render without admin layout shell
  if (isLoginPage) {
    return <div className="min-h-screen bg-muted/20">{children}</div>;
  }

  // Guard [Ticket T-07, PRD 6.1]: Verify is_admin()
  // Redirects unauthenticated or non-admin users to /login?error=unauthorized
  const { user } = await assertAdminOrRedirect("/login?error=unauthorized");

  return (
    <div className="min-h-screen bg-muted/20 flex flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-14 items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-6">
            <Link href="/" className="font-semibold text-foreground">
              Portfolio CMS
            </Link>
            <nav className="flex items-center gap-4 text-sm font-medium text-muted-foreground">
              <Link href="/" className="transition-colors hover:text-foreground">
                Dashboard
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground hidden sm:inline-block">
              {user.email}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="flex-1 p-4 sm:p-8 container mx-auto">{children}</main>
    </div>
  );
}
