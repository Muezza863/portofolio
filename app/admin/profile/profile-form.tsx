"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  User,
  Mail,
  Briefcase,
  Globe,
  Link2,
  Plus,
  Trash2,
  Sparkles,
} from "lucide-react";
import { updateProfile } from "@/app/admin/actions/profile";
import { cleanupTempFiles } from "@/app/admin/actions/projects";
import { ImageUploader, PdfUploader } from "@/components/admin";
import { generateAvatarPath, generateCvPath } from "@/lib/storage/paths";
import type { Profile } from "@/types/database";

interface ProfileFormProps {
  initialProfile: Profile;
}

interface CustomSocialLink {
  key: string;
  url: string;
}

/**
 * Admin Profile Management Form Component [PRD 4.2 ADM-05, Ticket T-15]
 * - Full name, headline, bio, contact email
 * - Open to work status toggle
 * - Social links (GitHub, LinkedIn, Twitter, Website + custom links)
 * - Avatar upload (5 MB max, square) & CV upload (10 MB max, PDF)
 * - Replaces old files and revalidates 'profile' cache tag
 */
export function ProfileForm({ initialProfile }: ProfileFormProps) {
  const router = useRouter();

  // Basic Information
  const [fullName, setFullName] = useState(initialProfile.full_name || "");
  const [headline, setHeadline] = useState(initialProfile.headline || "");
  const [bio, setBio] = useState(initialProfile.bio || "");
  const [contactEmail, setContactEmail] = useState(
    initialProfile.contact_email || ""
  );
  const [openToWork, setOpenToWork] = useState(
    initialProfile.open_to_work ?? false
  );

  // Media & Documents
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    initialProfile.avatar_url || null
  );
  const [cvPdfUrl, setCvPdfUrl] = useState<string | null>(
    initialProfile.cv_pdf_url || null
  );

  // Social Links
  const initialSocial = initialProfile.social_links || {};
  const [githubUrl, setGithubUrl] = useState(initialSocial.github || "");
  const [linkedinUrl, setLinkedinUrl] = useState(initialSocial.linkedin || "");
  const [twitterUrl, setTwitterUrl] = useState(
    initialSocial.twitter || initialSocial.x || ""
  );
  const [websiteUrl, setWebsiteUrl] = useState(initialSocial.website || "");

  // Custom extra social links
  const standardKeys = new Set(["github", "linkedin", "twitter", "x", "website"]);
  const extraLinks: CustomSocialLink[] = Object.entries(initialSocial)
    .filter(([key]) => !standardKeys.has(key))
    .map(([key, url]) => ({ key, url }));

  const [customLinks, setCustomLinks] = useState<CustomSocialLink[]>(extraLinks);

  // Track newly uploaded files during this session for Cancel cleanup [PRD 4.4 #4]
  const [newlyUploadedUrls, setNewlyUploadedUrls] = useState<string[]>([]);

  // Feedback states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function trackNewUpload(url: string) {
    setNewlyUploadedUrls((prev) => [...prev, url]);
  }

  function addCustomLink() {
    setCustomLinks((prev) => [...prev, { key: "", url: "" }]);
  }

  function updateCustomLink(index: number, field: "key" | "url", value: string) {
    setCustomLinks((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  function removeCustomLink(index: number) {
    setCustomLinks((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Validation
    const cleanName = fullName.trim();
    if (!cleanName) {
      setErrorMessage("Full name is required.");
      return;
    }

    const cleanEmail = contactEmail.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMessage("Please enter a valid contact email address.");
      return;
    }

    // Assemble social links object
    const socialLinksMap: Record<string, string> = {};
    if (githubUrl.trim()) socialLinksMap.github = githubUrl.trim();
    if (linkedinUrl.trim()) socialLinksMap.linkedin = linkedinUrl.trim();
    if (twitterUrl.trim()) socialLinksMap.twitter = twitterUrl.trim();
    if (websiteUrl.trim()) socialLinksMap.website = websiteUrl.trim();

    for (const custom of customLinks) {
      const key = custom.key.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
      const url = custom.url.trim();
      if (key && url) {
        socialLinksMap[key] = url;
      }
    }

    setIsSubmitting(true);

    try {
      const result = await updateProfile({
        full_name: cleanName,
        headline: headline.trim() || null,
        bio: bio.trim() || null,
        contact_email: cleanEmail || null,
        open_to_work: openToWork,
        social_links: socialLinksMap,
        avatar_url: avatarUrl,
        cv_pdf_url: cvPdfUrl,
      });

      if (!result.success) {
        setErrorMessage(result.error || "Failed to update profile.");
        setIsSubmitting(false);
        return;
      }

      setSuccessMessage("Profile updated successfully and cache revalidated.");
      setNewlyUploadedUrls([]); // Reset tracked temporary files
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleReset() {
    if (newlyUploadedUrls.length > 0) {
      setIsCancelling(true);
      try {
        await cleanupTempFiles(newlyUploadedUrls);
      } catch (err) {
        console.warn("Failed to cleanup temporary files:", err);
      }
      setIsCancelling(false);
    }
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {/* Top Header & Save Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Profile &amp; Settings
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Manage your personal identity, bio, contact details, social links, and CV.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {newlyUploadedUrls.length > 0 && (
            <button
              type="button"
              disabled={isSubmitting || isCancelling}
              onClick={handleReset}
              className="inline-flex h-9 items-center justify-center rounded-xl border border-input bg-background px-4 text-xs font-semibold text-foreground shadow-sm hover:bg-muted disabled:opacity-50 transition-colors"
            >
              {isCancelling ? "Discarding..." : "Discard Uploads"}
            </button>
          )}

          <button
            type="submit"
            disabled={isSubmitting || isCancelling}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving Changes...</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>Save Profile</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successMessage && (
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-600 dark:text-emerald-400 flex items-start gap-3 animate-in fade-in">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold">Changes Saved</p>
            <p className="text-xs opacity-90">{successMessage}</p>
          </div>
        </div>
      )}

      {/* Error Notification Banner */}
      {errorMessage && (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive flex items-start gap-3 animate-in fade-in">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold">Unable to save profile</p>
            <p className="text-xs opacity-90">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Section 1: Basic Identity & Headline */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-6">
        <h2 className="text-base font-bold text-foreground border-b pb-3 flex items-center gap-2">
          <User className="h-4 w-4 text-muted-foreground" />
          <span>1. Personal Identity</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Full Name */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-semibold text-foreground">
              Full Name <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Alex Morgan"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Headline */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-semibold text-foreground">
              Headline
            </label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Full-Stack Engineer &amp; Open Source Contributor"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="text-[11px] text-muted-foreground">
              Short professional title shown prominently on the public homepage hero.
            </p>
          </div>

          {/* Contact Email */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span>Contact Email</span>
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="you@domain.com"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="text-[11px] text-muted-foreground">
              Used for the mailto: link in the hero, contact section, and footer [PRD 4.1 PUB-05].
            </p>
          </div>

          {/* Open to Work Toggle */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <Briefcase className="h-4 w-4 text-muted-foreground" />
              <span>Availability Status</span>
            </label>
            <label className="flex items-center gap-3 p-2.5 rounded-xl border border-border/80 bg-muted/20 hover:bg-muted/30 cursor-pointer transition-colors select-none">
              <input
                type="checkbox"
                checked={openToWork}
                onChange={(e) => setOpenToWork(e.target.checked)}
                disabled={isSubmitting}
                className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
              />
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-foreground">
                    Open to Work
                  </span>
                  {openToWork && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.2 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Active
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Displays &ldquo;Open to Work&rdquo; badge on the homepage hero [PRD 4.1 PUB-01].
                </p>
              </div>
            </label>
          </div>

          {/* Bio */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-semibold text-foreground">
              Biography / Summary
            </label>
            <textarea
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell visitors about your background, expertise, passions, and what drives your work..."
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-y min-h-[100px]"
            />
          </div>
        </div>
      </div>

      {/* Section 2: Avatar & CV Documents */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-6">
        <h2 className="text-base font-bold text-foreground border-b pb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-muted-foreground" />
          <span>2. Media &amp; Documents</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Avatar Uploader */}
          <ImageUploader
            label="Profile Avatar"
            description="JPG, PNG, WebP up to 5 MB (1:1 square)"
            value={avatarUrl}
            onChange={setAvatarUrl}
            getTargetPath={(ext) => generateAvatarPath(ext)}
            onNewUpload={trackNewUpload}
            aspectRatio="square"
            disabled={isSubmitting}
          />

          {/* CV Document Uploader */}
          <PdfUploader
            label="Curriculum Vitae (PDF)"
            description="Active CV file for 'View CV' button (max 10 MB)"
            value={cvPdfUrl}
            onChange={setCvPdfUrl}
            getTargetPath={() => generateCvPath()}
            onNewUpload={trackNewUpload}
            disabled={isSubmitting}
          />
        </div>
      </div>

      {/* Section 3: Social Links */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b pb-3">
          <h2 className="text-base font-bold text-foreground flex items-center gap-2">
            <Globe className="h-4 w-4 text-muted-foreground" />
            <span>3. Social Profiles &amp; Web Links</span>
          </h2>

          <button
            type="button"
            onClick={addCustomLink}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1 rounded-lg border border-input bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Custom Link</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* GitHub */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
              <span>GitHub URL</span>
            </label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* LinkedIn */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
              <span>LinkedIn URL</span>
            </label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Twitter / X */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Link2 className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Twitter / X URL</span>
            </label>
            <input
              type="url"
              value={twitterUrl}
              onChange={(e) => setTwitterUrl(e.target.value)}
              placeholder="https://x.com/username"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Website */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Personal Website / Blog</span>
            </label>
            <input
              type="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://myblog.com"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        {/* Custom Extra Links */}
        {customLinks.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-border/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Additional Custom Links
            </p>
            {customLinks.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.key}
                  onChange={(e) => updateCustomLink(index, "key", e.target.value)}
                  placeholder="Platform (e.g. YouTube)"
                  disabled={isSubmitting}
                  className="w-36 sm:w-44 rounded-xl border border-input bg-card px-3 py-1.5 text-xs shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <input
                  type="url"
                  value={item.url}
                  onChange={(e) => updateCustomLink(index, "url", e.target.value)}
                  placeholder="https://..."
                  disabled={isSubmitting}
                  className="flex-1 rounded-xl border border-input bg-card px-3 py-1.5 text-xs shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <button
                  type="button"
                  onClick={() => removeCustomLink(index)}
                  disabled={isSubmitting}
                  className="rounded-lg p-1.5 text-destructive hover:bg-destructive/10 transition-colors"
                  title="Remove link"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Save Bar */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t">
        <button
          type="submit"
          disabled={isSubmitting || isCancelling}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving Profile...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>Save Profile Changes</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
