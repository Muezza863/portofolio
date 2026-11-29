import { assertAdminOrRedirect } from "@/lib/supabase/admin";
import { ProfileForm } from "./profile-form";
import type { Profile } from "@/types/database";

export const instant = false;

/**
 * Admin Profile Management Page [PRD 4.2 ADM-05, Ticket T-15]
 * Guarded by assertAdminOrRedirect().
 * Fetches singleton profile and renders ProfileForm.
 */
export default async function AdminProfilePage() {
  const { supabase } = await assertAdminOrRedirect();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("singleton", true)
    .maybeSingle();

  if (error) {
    console.error("Failed to load profile in admin dashboard:", error.message);
  }

  const currentProfile: Profile = profile || {
    id: "",
    singleton: true,
    full_name: "",
    headline: null,
    bio: null,
    avatar_url: null,
    cv_pdf_url: null,
    contact_email: null,
    open_to_work: false,
    social_links: {},
    updated_at: new Date().toISOString(),
  };

  return (
    <div className="py-2">
      <ProfileForm initialProfile={currentProfile} />
    </div>
  );
}
