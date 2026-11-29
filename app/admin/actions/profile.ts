"use server";

import { requireAdmin } from "@/lib/supabase/admin";
import { revalidateProfile } from "@/lib/data/revalidate";
import { deleteFileByUrl } from "@/lib/storage/delete";
import type { Profile } from "@/types/database";
import {
  type ProfileFormData,
  type ActionResult,
  compactWhitespace,
} from "./types";

/**
 * Server Action: Update admin profile [PRD 4.2 ADM-05, Ticket T-10]
 * - Guarded by requireAdmin()
 * - Updates single-row profiles table (singleton = true)
 * - Order: Update DB -> delete old avatar/CV if replaced [PRD 4.4 #2]
 * - Triggers revalidateProfile() [PRD 4.3]
 */
export async function updateProfile(
  data: ProfileFormData
): Promise<ActionResult<Profile>> {
  try {
    const { supabase } = await requireAdmin();

    // 1. Validate full_name
    const fullName = compactWhitespace(data.full_name);
    if (!fullName) {
      return { success: false, error: "Full name is required." };
    }

    // 2. Validate email format if provided
    const contactEmail = data.contact_email?.trim() || null;
    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return { success: false, error: "Invalid contact email address." };
    }

    // 3. Fetch existing profile to detect replaced files
    const { data: current, error: fetchErr } = await supabase
      .from("profiles")
      .select("avatar_url, cv_pdf_url")
      .eq("singleton", true)
      .maybeSingle();

    if (fetchErr) {
      return { success: false, error: `Database error: ${fetchErr.message}` };
    }

    // 4. Update profiles row (singleton = true)
    const { data: updatedProfile, error: updateErr } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        headline: data.headline ? data.headline.trim() : null,
        bio: data.bio ? data.bio.trim() : null,
        contact_email: contactEmail,
        open_to_work: Boolean(data.open_to_work),
        social_links: data.social_links || {},
        avatar_url: data.avatar_url || null,
        cv_pdf_url: data.cv_pdf_url || null,
      })
      .eq("singleton", true)
      .select()
      .single();

    if (updateErr) {
      return { success: false, error: `Failed to update profile: ${updateErr.message}` };
    }

    // 5. Clean up old replaced files [PRD 4.4 #2]
    // Clean up old avatar if replaced
    if (
      current?.avatar_url &&
      current.avatar_url !== data.avatar_url
    ) {
      await deleteFileByUrl(current.avatar_url, supabase);
    }

    // Clean up old CV PDF if replaced
    if (
      current?.cv_pdf_url &&
      current.cv_pdf_url !== data.cv_pdf_url
    ) {
      await deleteFileByUrl(current.cv_pdf_url, supabase);
    }

    // 6. Tag revalidation [PRD 4.3, Ticket T-10]
    revalidateProfile();

    return { success: true, data: updatedProfile };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update profile.";
    return { success: false, error: message };
  }
}

/**
 * Server Action: Fetch profile for the admin editing form [PRD 4.2 ADM-05]
 * - Guarded by requireAdmin()
 */
export async function getAdminProfile(): Promise<ActionResult<Profile>> {
  try {
    const { supabase } = await requireAdmin();

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("singleton", true)
      .maybeSingle();

    if (error) {
      return { success: false, error: error.message };
    }

    if (!data) {
      return { success: false, error: "Profile record not found." };
    }

    return { success: true, data };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch profile.";
    return { success: false, error: message };
  }
}
