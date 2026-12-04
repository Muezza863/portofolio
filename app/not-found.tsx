import Link from "next/link";
import { Compass, FolderKanban, Home } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * Custom 404 Page Not Found Component [PRD 4.1 PUB-03, Ticket T-16, T-29]
 * - Swiss Minimalism (0px radius, high contrast, zero shadows)
 * - Single <h1> tag with clear recovery links (Home & Projects)
 */
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[1200px] items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <Card
        variant="outlined"
        padding="lg"
        className="w-full max-w-lg border-dashed border-input p-8 text-center sm:p-12"
      >
        {/* Icon Frame */}
        <div className="mx-auto mb-6 flex size-16 items-center justify-center border border-border bg-muted text-foreground">
          <Compass className="size-8 text-accent" aria-hidden="true" />
        </div>

        {/* Status Badge */}
        <div className="mb-4 flex justify-center">
          <Badge variant="outline">404 Not Found</Badge>
        </div>

        {/* Single <h1> per page */}
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Page Not Found
        </h1>

        <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
          The page you are looking for does not exist, has been unpublished, or
          may have been moved to a different address.
        </p>

        {/* Recovery Paths */}
        <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <Link href="/" className={buttonVariants({ variant: "default" })}>
            <Home className="size-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <Link
            href="/projects"
            className={buttonVariants({ variant: "outline" })}
          >
            <FolderKanban className="size-4" aria-hidden="true" />
            <span>Browse Projects</span>
          </Link>
        </div>
      </Card>
    </div>
  );
}
