import { assertAdminOrRedirect } from "@/lib/supabase/admin";

export const instant = false;

export default async function AdminProfilePage() {
  await assertAdminOrRedirect();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          Profile & Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update personal details, headline, bio, contact email, and CV document.
        </p>
      </div>

      <div className="rounded-xl border bg-card p-12 text-center shadow-sm">
        <p className="text-sm text-muted-foreground">
          Profile management form will be loaded here (Ticket T-15).
        </p>
      </div>
    </div>
  );
}
