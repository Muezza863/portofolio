"use client";

import { useTransition } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/app/admin/login/actions";

export function LogoutButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      loading={isPending}
      onClick={() => {
        startTransition(async () => {
          await logoutAction();
        });
      }}
    >
      {!isPending && <LogOut className="h-4 w-4" aria-hidden="true" />}
      <span>{isPending ? "Signing out..." : "Sign out"}</span>
    </Button>
  );
}
