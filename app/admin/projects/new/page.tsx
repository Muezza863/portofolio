import Link from "next/link";
import { assertAdminOrRedirect } from "@/lib/supabase/admin";
import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export const instant = false;

export default async function NewProjectPage() {
  await assertAdminOrRedirect();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/projects"
          className={buttonVariants({ variant: "outline", size: "sm" }) + " flex items-center gap-1.5"}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Projects</span>
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          Create New Project
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Add a new work or case study to your portfolio. (Form will be fully implemented in Ticket T-14).
        </p>
      </div>

      <div className="rounded-2xl border bg-card p-12 text-center shadow-sm">
        <p className="text-sm text-muted-foreground">
          Project create form with uploader, markdown preview, and autocomplete is coming in T-13 and T-14.
        </p>
      </div>
    </div>
  );
}
