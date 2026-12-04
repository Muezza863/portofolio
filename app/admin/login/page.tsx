import { Suspense } from "react";
import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Admin Sign In | Portfolio CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4 sm:p-6">
      <Card variant="outlined" padding="lg" className="w-full max-w-md space-y-6 bg-card">
        <div className="space-y-2 border-b border-border pb-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CMS Access</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Admin Sign In
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter your administrator credentials to access the portfolio CMS.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="py-4 text-center text-sm text-muted-foreground">
              Loading sign-in form...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </Card>
    </main>
  );
}
