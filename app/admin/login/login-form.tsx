"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginAction, type ActionState } from "./actions";

export function LoginForm() {
  const searchParams = useSearchParams();
  const unauthorizedParam = searchParams.get("error") === "unauthorized";

  const [email, setEmail] = useState("");
  const errorAlertRef = useRef<HTMLDivElement>(null);

  const [state, formAction, isPending] = useActionState<ActionState | null, FormData>(
    loginAction,
    null
  );

  const errorMessage =
    state?.error ||
    (unauthorizedParam
      ? "Not authorized. Please sign in with an administrator account."
      : null);

  useEffect(() => {
    if (errorMessage) {
      errorAlertRef.current?.focus();
    }
  }, [errorMessage]);

  return (
    <form action={formAction} className="space-y-5" noValidate={false}>
      {errorMessage && (
        <div
          id="login-error"
          ref={errorAlertRef}
          role="alert"
          tabIndex={-1}
          className="flex items-start gap-2.5 border border-destructive bg-destructive/5 p-3 text-sm text-destructive focus:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-sm font-medium leading-none text-foreground"
        >
          Email address
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={isPending}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={Boolean(errorMessage)}
          aria-describedby={errorMessage ? "login-error" : undefined}
          placeholder="admin@example.com"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="block text-sm font-medium leading-none text-foreground"
        >
          Password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={isPending}
          error={Boolean(errorMessage)}
          aria-describedby={errorMessage ? "login-error" : undefined}
          placeholder="••••••••"
        />
        <p className="text-xs text-muted-foreground">
          Password managers and paste are supported.
        </p>
      </div>

      <Button type="submit" loading={isPending} className="w-full">
        {isPending ? "Signing in..." : "Sign in to Dashboard"}
      </Button>
    </form>
  );
}
