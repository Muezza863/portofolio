"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export interface ActionState {
  error?: string;
  success?: boolean;
}

/**
 * Server Action for admin login [PRD 4.2 ADM-01, 6.1]
 * Verifies email/password and checks is_admin() in admin_users table.
 * If user is not an admin, immediately signs them out and rejects access.
 */
export async function loginAction(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Please provide both email and password." };
  }

  const supabase = await createClient();

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    return { error: "Invalid email or password." };
  }

  // Check admin authorization via RPC is_admin() [PRD 4.2 ADM-01, 6.1]
  const { data: isAuthorizedAdmin, error: rpcError } = await supabase.rpc("is_admin");

  if (rpcError || !isAuthorizedAdmin) {
    // Authenticated user is not registered in admin_users!
    // Sign out immediately to clear the session [PRD 4.2 ADM-01]
    await supabase.auth.signOut();
    return {
      error: "Not authorized. Your account does not have administrator privileges.",
    };
  }

  redirect("/");
}

/**
 * Server Action for admin logout [Ticket T-07]
 */
export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
