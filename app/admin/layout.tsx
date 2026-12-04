import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { headers } from "next/headers";
import { assertAdminOrRedirect } from "@/lib/supabase/admin";
import { AdminNav } from "./components/admin-nav";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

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
    return (
      <div
        className={`${inter.variable} admin-theme font-sans min-h-screen bg-muted/20 text-foreground antialiased`}
      >
        {children}
      </div>
    );
  }

  // Guard [Ticket T-07, PRD 6.1]: Verify is_admin()
  // Redirects unauthenticated or non-admin users to /login?error=unauthorized
  const { user } = await assertAdminOrRedirect("/login?error=unauthorized");

  return (
    <div
      className={`${inter.variable} admin-theme font-sans min-h-screen bg-muted/20 text-foreground flex flex-col antialiased`}
    >
      <AdminNav userEmail={user.email || "Admin"} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 container mx-auto">{children}</main>
    </div>
  );
}
