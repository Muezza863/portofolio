import Link from "next/link";
import { Compass, Home, FolderKanban } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

/**
 * Custom 404 Page Not Found Component [PRD 4.1 PUB-03, Ticket T-16]
 * Single <h1> tag, fully responsive and accessible.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      {/* Icon Badge */}
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground mb-6 shadow-inner">
        <Compass className="h-8 w-8 text-primary" />
      </div>

      {/* Pill Badge */}
      <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-3">
        404 Not Found
      </span>

      {/* Single <h1> per page [Ticket T-16 DoD] */}
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
        Page Not Found
      </h1>

      <p className="mt-3 max-w-md text-sm text-muted-foreground leading-relaxed">
        The page you are looking for doesn&apos;t exist, has been unpublished,
        or was moved to a new URL.
      </p>

      {/* Action Buttons */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
        <Link
          href="/"
          className={buttonVariants() + " flex items-center justify-center gap-2 w-full sm:w-auto px-5"}
        >
          <Home className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>

        <Link
          href="/projects"
          className={buttonVariants({ variant: "outline" }) + " flex items-center justify-center gap-2 w-full sm:w-auto px-5"}
        >
          <FolderKanban className="h-4 w-4" />
          <span>Browse Projects</span>
        </Link>
      </div>
    </div>
  );
}
