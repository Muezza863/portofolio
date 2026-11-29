import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "./server";

export interface AdminSession {
  user: User;
  supabase: Awaited<ReturnType<typeof createClient>>;
}

/**
 * Checks whether the current session belongs to an admin [PRD 5.1, 6.1].
 * Calls `supabase.rpc('is_admin')`.
 */
export async function isAdmin(): Promise<boolean> {
  try {
    const supabase = await createClient();

    // Verify session using getUser() [PRD 6.1, SKILLS.md 2.2]
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return false;
    }

    // Call security definer function is_admin() [PRD 5.1, 6.1]
    const { data: adminStatus, error: rpcError } = await supabase.rpc("is_admin");

    if (rpcError || !adminStatus) {
      return false;
    }

    return Boolean(adminStatus);
  } catch (error) {
    console.error("Error checking admin status:", error);
    return false;
  }
}

/**
 * Guard helper for Server Actions and protected endpoints [Ticket T-06, PRD 6.1, SKILLS.md 5.1].
 * Re-checks user session and verifies is_admin() on the database.
 * Throws an error if the caller is not an authorized admin.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const supabase = await createClient();

  // 1. Check user authentication via getUser()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("Unauthorized: Authentication required");
  }

  // 2. Check admin authorization via RPC is_admin()
  const { data: adminStatus, error: rpcError } = await supabase.rpc("is_admin");

  if (rpcError || !adminStatus) {
    throw new Error("Forbidden: Admin access required");
  }

  return { user, supabase };
}

/**
 * Guard helper for Admin Layout / Server Components [PRD 6.1, Ticket T-07].
 * If the user is unauthenticated or not an admin, redirects to /login.
 */
export async function assertAdminOrRedirect(
  redirectTo = "/login?error=unauthorized"
): Promise<AdminSession> {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect(redirectTo);
  }

  const { data: adminStatus, error: rpcError } = await supabase.rpc("is_admin");

  if (rpcError || !adminStatus) {
    redirect(redirectTo);
  }

  return { user, supabase };
}
