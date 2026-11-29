import { assertAdminOrRedirect } from "@/lib/supabase/admin";

export const instant = false;

export default async function AdminDashboardPage() {
  const { user } = await assertAdminOrRedirect();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="text-muted-foreground">
          Welcome back, {user.email}. You are logged in as an administrator.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="font-semibold text-card-foreground">Projects Management</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage your portfolio projects, create new case studies, and organize your showcase.
          </p>
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="font-semibold text-card-foreground">Profile & Settings</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Update personal bio, headline, active CV attachment, and social links.
          </p>
        </div>
      </div>
    </div>
  );
}
