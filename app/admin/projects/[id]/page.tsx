import Link from "next/link";
import { assertAdminOrRedirect } from "@/lib/supabase/admin";
import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export const instant = false;

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  const { id } = await params;
  const { supabase } = await assertAdminOrRedirect();

  const { data: project } = await supabase
    .from("projects")
    .select("title, slug")
    .eq("id", id)
    .maybeSingle();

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
          Edit Project: {project?.title || id}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update project details, images, or markdown content. (Form will be fully implemented in Ticket T-14).
        </p>
      </div>

      <div className="rounded-2xl border bg-card p-12 text-center shadow-sm">
        <p className="text-sm text-muted-foreground">
          Project edit form with uploader, markdown preview, and autocomplete is coming in T-13 and T-14.
        </p>
      </div>
    </div>
  );
}
