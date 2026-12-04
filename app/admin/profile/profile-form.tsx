"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Globe,
  Link2,
  Mail,
  Plus,
  Save,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { updateProfile } from "@/app/admin/actions/profile";
import { cleanupTempFiles } from "@/app/admin/actions/projects";
import { ImageUploader, PdfUploader } from "@/components/admin";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { generateAvatarPath, generateCvPath } from "@/lib/storage/paths";
import type { Profile } from "@/types/database";

interface ProfileFormProps {
  initialProfile: Profile;
}

interface CustomSocialLink {
  key: string;
  url: string;
}

interface FormErrorItem {
  fieldId: string;
  label: string;
  message: string;
}

function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Admin Profile Management Form Component [PRD 4.2 ADM-05, Ticket T-15]
 * - Full name, headline, bio, contact email
 * - Open to work status toggle
 * - Social links (GitHub, LinkedIn, Twitter, Website + custom links)
 * - Avatar upload (5 MB max, square) & CV upload (10 MB max, PDF)
 * - Focusable error summary + inline aria-describedby errors + preserved input
 */
export function ProfileForm({ initialProfile }: ProfileFormProps) {
  const router = useRouter();
  const { toast } = useToast();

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
  const standardKeys = new Set([
    "github",
    "linkedin",
    "twitter",
    "x",
    "website",
  ]);
  const extraLinks: CustomSocialLink[] = Object.entries(initialSocial)
    .filter(([key]) => !standardKeys.has(key))
    .map(([key, url]) => ({ key, url }));

  const [customLinks, setCustomLinks] =
    useState<CustomSocialLink[]>(extraLinks);

  // Track newly uploaded files during this session for Cancel cleanup [PRD 4.4 #4]
  const [newlyUploadedUrls, setNewlyUploadedUrls] = useState<string[]>([]);

  // Feedback & validation states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorSummaryItems, setErrorSummaryItems] = useState<FormErrorItem[]>(
    []
  );
  const [errorTriggerCount, setErrorTriggerCount] = useState(0);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (errorTriggerCount > 0) {
      errorSummaryRef.current?.focus();
    }
  }, [errorTriggerCount]);

  function trackNewUpload(url: string) {
    setNewlyUploadedUrls((prev) => [...prev, url]);
  }

  function clearFieldError(fieldKey: string) {
    setFieldErrors((prev) => {
      if (!prev[fieldKey]) return prev;
      const next = { ...prev };
      delete next[fieldKey];
      return next;
    });
  }

  function addCustomLink() {
    setCustomLinks((prev) => [...prev, { key: "", url: "" }]);
  }

  function updateCustomLink(
    index: number,
    field: "key" | "url",
    value: string
  ) {
    setCustomLinks((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  }

  function removeCustomLink(index: number) {
    setCustomLinks((prev) => prev.filter((_, i) => i !== index));
  }

  function validateForm(): {
    errors: Record<string, string>;
    items: FormErrorItem[];
    cleanName: string;
    cleanEmail: string;
  } {
    const errors: Record<string, string> = {};
    const items: FormErrorItem[] = [];

    const cleanName = fullName.trim();
    if (!cleanName) {
      const msg = "Full name is required.";
      errors.fullName = msg;
      items.push({
        fieldId: "profile-full-name",
        label: "Full Name",
        message: msg,
      });
    }

    const cleanEmail = contactEmail.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const msg = "Please enter a valid contact email address.";
      errors.contactEmail = msg;
      items.push({
        fieldId: "profile-contact-email",
        label: "Contact Email",
        message: msg,
      });
    }

    const socialChecks = [
      { key: "githubUrl", id: "profile-github-url", label: "GitHub URL", val: githubUrl },
      { key: "linkedinUrl", id: "profile-linkedin-url", label: "LinkedIn URL", val: linkedinUrl },
      { key: "twitterUrl", id: "profile-twitter-url", label: "Twitter / X URL", val: twitterUrl },
      { key: "websiteUrl", id: "profile-website-url", label: "Personal Website URL", val: websiteUrl },
    ];

    for (const check of socialChecks) {
      if (check.val.trim() && !isValidHttpUrl(check.val.trim())) {
        const msg = `${check.label} must start with http:// or https://.`;
        errors[check.key] = msg;
        items.push({
          fieldId: check.id,
          label: check.label,
          message: msg,
        });
      }
    }

    return { errors, items, cleanName, cleanEmail };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    setSuccessMessage(null);

    const { errors, items, cleanName, cleanEmail } = validateForm();
    if (items.length > 0) {
      setFieldErrors(errors);
      setErrorSummaryItems(items);
      setErrorTriggerCount((c) => c + 1);
      toast({
        title: "Validation required",
        description: `Please fix ${items.length} ${items.length === 1 ? "field" : "fields"} before saving.`,
        type: "error",
      });
      return;
    }

    setFieldErrors({});
    setErrorSummaryItems([]);

    // Assemble social links object
    const socialLinksMap: Record<string, string> = {};
    if (githubUrl.trim()) socialLinksMap.github = githubUrl.trim();
    if (linkedinUrl.trim()) socialLinksMap.linkedin = linkedinUrl.trim();
    if (twitterUrl.trim()) socialLinksMap.twitter = twitterUrl.trim();
    if (websiteUrl.trim()) socialLinksMap.website = websiteUrl.trim();

    for (const custom of customLinks) {
      const key = custom.key
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "");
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
        const msg = result.error || "Failed to update profile.";
        setServerError(msg);
        setErrorTriggerCount((c) => c + 1);
        setIsSubmitting(false);
        toast({
          title: "Unable to save profile",
          description: msg,
          type: "error",
        });
        return;
      }

      const okMsg = "Profile updated successfully and cache revalidated.";
      setSuccessMessage(okMsg);
      setNewlyUploadedUrls([]);
      toast({
        title: "Profile saved",
        description: okMsg,
        type: "success",
      });
      router.refresh();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setServerError(msg);
      setErrorTriggerCount((c) => c + 1);
      toast({
        title: "Unable to save profile",
        description: msg,
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleReset() {
    if (newlyUploadedUrls.length > 0) {
      setIsCancelling(true);
      try {
        await cleanupTempFiles(newlyUploadedUrls);
        setNewlyUploadedUrls([]);
        toast({
          title: "Temporary uploads discarded",
          description: "Unsaved uploaded assets were cleaned up.",
          type: "info",
        });
      } catch (err) {
        console.warn("Failed to cleanup temporary files:", err);
      }
      setIsCancelling(false);
    }
    router.refresh();
  }

  const hasErrors = Boolean(serverError) || errorSummaryItems.length > 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-4xl space-y-8">
      {/* Top Header & Save Button */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Profile &amp; Settings
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Manage your personal identity, bio, contact details, social links,
            and CV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {newlyUploadedUrls.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSubmitting || isCancelling}
              loading={isCancelling}
              onClick={handleReset}
            >
              {isCancelling ? "Discarding..." : "Discard Uploads"}
            </Button>
          )}

          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting || isCancelling}
            loading={isSubmitting}
          >
            {!isSubmitting && <Save className="h-4 w-4" aria-hidden="true" />}
            <span>{isSubmitting ? "Saving Changes..." : "Save Profile"}</span>
          </Button>
        </div>
      </div>

      {/* Success Notification Banner */}
      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-3 border border-success bg-success/10 p-4 text-sm text-foreground"
        >
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-success"
            aria-hidden="true"
          />
          <div className="space-y-0.5">
            <p className="font-semibold text-success">Changes Saved</p>
            <p className="text-xs text-muted-foreground">{successMessage}</p>
          </div>
        </div>
      )}

      {/* Focusable Error Summary Banner */}
      {hasErrors && (
        <div
          ref={errorSummaryRef}
          role="alert"
          tabIndex={-1}
          aria-labelledby="profile-error-summary-title"
          className="border border-destructive bg-destructive/5 p-4 text-sm text-destructive focus:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0"
              aria-hidden="true"
            />
            <div className="flex-1 space-y-2">
              <h2
                id="profile-error-summary-title"
                className="font-semibold text-destructive"
              >
                {errorSummaryItems.length > 0
                  ? `Please fix ${errorSummaryItems.length} ${errorSummaryItems.length === 1 ? "field" : "fields"} below`
                  : "Unable to save profile"}
              </h2>

              {serverError && (
                <p className="text-xs text-foreground">{serverError}</p>
              )}

              {errorSummaryItems.length > 0 && (
                <ul className="list-disc space-y-1 pl-5 text-xs">
                  {errorSummaryItems.map((item) => (
                    <li key={item.fieldId}>
                      <a
                        href={`#${item.fieldId}`}
                        className="font-semibold underline underline-offset-2 hover:opacity-80"
                      >
                        {item.label}:
                      </a>{" "}
                      <span className="text-foreground">{item.message}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Section 1: Basic Identity & Headline */}
      <Card variant="outlined" padding="lg" className="space-y-6">
        <h2 className="flex items-center gap-2 border-b border-border pb-3 text-base font-bold text-foreground">
          <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span>1. Personal Identity</span>
        </h2>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Full Name */}
          <div className="space-y-1.5 md:col-span-2">
            <label
              htmlFor="profile-full-name"
              className="block text-sm font-semibold text-foreground"
            >
              Full Name <span className="text-destructive">*</span>
            </label>
            <Input
              id="profile-full-name"
              type="text"
              required
              value={fullName}
              error={Boolean(fieldErrors.fullName)}
              aria-describedby={
                fieldErrors.fullName ? "profile-full-name-error" : undefined
              }
              onChange={(e) => {
                setFullName(e.target.value);
                clearFieldError("fullName");
              }}
              placeholder="e.g. Alex Morgan"
              disabled={isSubmitting}
            />
            {fieldErrors.fullName && (
              <p
                id="profile-full-name-error"
                className="text-xs font-medium text-destructive"
              >
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          {/* Headline */}
          <div className="space-y-1.5 md:col-span-2">
            <label
              htmlFor="profile-headline"
              className="block text-sm font-semibold text-foreground"
            >
              Headline
            </label>
            <Input
              id="profile-headline"
              type="text"
              value={headline}
              aria-describedby="profile-headline-help"
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Full-Stack Engineer & Open Source Contributor"
              disabled={isSubmitting}
            />
            <p id="profile-headline-help" className="text-xs text-muted-foreground">
              Short professional title shown prominently on the public homepage
              hero.
            </p>
          </div>

          {/* Contact Email */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-contact-email"
              className="flex items-center gap-1.5 text-sm font-semibold text-foreground"
            >
              <Mail
                className="h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <span>Contact Email</span>
            </label>
            <Input
              id="profile-contact-email"
              type="email"
              value={contactEmail}
              error={Boolean(fieldErrors.contactEmail)}
              aria-describedby={
                fieldErrors.contactEmail
                  ? "profile-contact-email-error profile-contact-email-help"
                  : "profile-contact-email-help"
              }
              onChange={(e) => {
                setContactEmail(e.target.value);
                clearFieldError("contactEmail");
              }}
              placeholder="you@domain.com"
              disabled={isSubmitting}
            />
            {fieldErrors.contactEmail && (
              <p
                id="profile-contact-email-error"
                className="text-xs font-medium text-destructive"
              >
                {fieldErrors.contactEmail}
              </p>
            )}
            <p
              id="profile-contact-email-help"
              className="text-xs text-muted-foreground"
            >
              Used for the mailto: link in the hero, contact section, and
              footer [PRD 4.1 PUB-05].
            </p>
          </div>

          {/* Open to Work Toggle */}
          <div className="space-y-1.5">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Briefcase
                className="h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <span>Availability Status</span>
            </span>
            <label
              htmlFor="profile-open-to-work"
              className="flex min-h-11 cursor-pointer select-none items-center gap-3 border border-input bg-muted/20 p-3 transition-colors hover:bg-muted/40"
            >
              <input
                id="profile-open-to-work"
                type="checkbox"
                checked={openToWork}
                onChange={(e) => setOpenToWork(e.target.checked)}
                disabled={isSubmitting}
                className="h-5 w-5 border-input accent-primary focus:ring-2 focus:ring-ring"
              />
              <div className="space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    Open to Work
                  </span>
                  {openToWork && (
                    <StatusBadge status="open-to-work" label="Active" />
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Displays &ldquo;Open to Work&rdquo; badge on the homepage hero
                  [PRD 4.1 PUB-01].
                </p>
              </div>
            </label>
          </div>

          {/* Bio */}
          <div className="space-y-1.5 md:col-span-2">
            <label
              htmlFor="profile-bio"
              className="block text-sm font-semibold text-foreground"
            >
              Biography / Summary
            </label>
            <Textarea
              id="profile-bio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell visitors about your background, expertise, passions, and what drives your work..."
              disabled={isSubmitting}
              className="min-h-[112px] resize-y"
            />
          </div>
        </div>
      </Card>

      {/* Section 2: Avatar & CV Documents */}
      <Card variant="outlined" padding="lg" className="space-y-6">
        <h2 className="flex items-center gap-2 border-b border-border pb-3 text-base font-bold text-foreground">
          <Sparkles
            className="h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
          <span>2. Media &amp; Documents</span>
        </h2>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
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
      </Card>

      {/* Section 3: Social Links */}
      <Card variant="outlined" padding="lg" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
            <Globe
              className="h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
            <span>3. Social Profiles &amp; Web Links</span>
          </h2>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addCustomLink}
            disabled={isSubmitting}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Custom Link</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* GitHub */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-github-url"
              className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
            >
              <Link2
                className="h-3.5 w-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <span>GitHub URL</span>
            </label>
            <Input
              id="profile-github-url"
              type="url"
              value={githubUrl}
              error={Boolean(fieldErrors.githubUrl)}
              aria-describedby={
                fieldErrors.githubUrl ? "profile-github-url-error" : undefined
              }
              onChange={(e) => {
                setGithubUrl(e.target.value);
                clearFieldError("githubUrl");
              }}
              placeholder="https://github.com/username"
              disabled={isSubmitting}
            />
            {fieldErrors.githubUrl && (
              <p
                id="profile-github-url-error"
                className="text-xs font-medium text-destructive"
              >
                {fieldErrors.githubUrl}
              </p>
            )}
          </div>

          {/* LinkedIn */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-linkedin-url"
              className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
            >
              <Link2
                className="h-3.5 w-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <span>LinkedIn URL</span>
            </label>
            <Input
              id="profile-linkedin-url"
              type="url"
              value={linkedinUrl}
              error={Boolean(fieldErrors.linkedinUrl)}
              aria-describedby={
                fieldErrors.linkedinUrl ? "profile-linkedin-url-error" : undefined
              }
              onChange={(e) => {
                setLinkedinUrl(e.target.value);
                clearFieldError("linkedinUrl");
              }}
              placeholder="https://linkedin.com/in/username"
              disabled={isSubmitting}
            />
            {fieldErrors.linkedinUrl && (
              <p
                id="profile-linkedin-url-error"
                className="text-xs font-medium text-destructive"
              >
                {fieldErrors.linkedinUrl}
              </p>
            )}
          </div>

          {/* Twitter / X */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-twitter-url"
              className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
            >
              <Link2
                className="h-3.5 w-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <span>Twitter / X URL</span>
            </label>
            <Input
              id="profile-twitter-url"
              type="url"
              value={twitterUrl}
              error={Boolean(fieldErrors.twitterUrl)}
              aria-describedby={
                fieldErrors.twitterUrl ? "profile-twitter-url-error" : undefined
              }
              onChange={(e) => {
                setTwitterUrl(e.target.value);
                clearFieldError("twitterUrl");
              }}
              placeholder="https://x.com/username"
              disabled={isSubmitting}
            />
            {fieldErrors.twitterUrl && (
              <p
                id="profile-twitter-url-error"
                className="text-xs font-medium text-destructive"
              >
                {fieldErrors.twitterUrl}
              </p>
            )}
          </div>

          {/* Website */}
          <div className="space-y-1.5">
            <label
              htmlFor="profile-website-url"
              className="flex items-center gap-1.5 text-xs font-semibold text-foreground"
            >
              <Globe
                className="h-3.5 w-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <span>Personal Website / Blog</span>
            </label>
            <Input
              id="profile-website-url"
              type="url"
              value={websiteUrl}
              error={Boolean(fieldErrors.websiteUrl)}
              aria-describedby={
                fieldErrors.websiteUrl ? "profile-website-url-error" : undefined
              }
              onChange={(e) => {
                setWebsiteUrl(e.target.value);
                clearFieldError("websiteUrl");
              }}
              placeholder="https://myblog.com"
              disabled={isSubmitting}
            />
            {fieldErrors.websiteUrl && (
              <p
                id="profile-website-url-error"
                className="text-xs font-medium text-destructive"
              >
                {fieldErrors.websiteUrl}
              </p>
            )}
          </div>
        </div>

        {/* Custom Extra Links */}
        {customLinks.length > 0 && (
          <div className="space-y-3 border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Additional Custom Links
            </p>
            {customLinks.map((item, index) => (
              <div
                key={index}
                className="flex flex-col gap-2 sm:flex-row sm:items-center"
              >
                <label
                  htmlFor={`custom-link-key-${index}`}
                  className="sr-only"
                >
                  Custom link platform {index + 1}
                </label>
                <Input
                  id={`custom-link-key-${index}`}
                  type="text"
                  value={item.key}
                  onChange={(e) => updateCustomLink(index, "key", e.target.value)}
                  placeholder="Platform (e.g. YouTube)"
                  disabled={isSubmitting}
                  className="sm:w-44"
                />

                <label
                  htmlFor={`custom-link-url-${index}`}
                  className="sr-only"
                >
                  Custom link URL {index + 1}
                </label>
                <Input
                  id={`custom-link-url-${index}`}
                  type="url"
                  value={item.url}
                  onChange={(e) => updateCustomLink(index, "url", e.target.value)}
                  placeholder="https://..."
                  disabled={isSubmitting}
                  className="flex-1"
                />

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => removeCustomLink(index)}
                  disabled={isSubmitting}
                  className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  title="Remove link"
                  aria-label={`Remove custom link ${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Bottom Save Bar */}
      <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
        <Button
          type="submit"
          disabled={isSubmitting || isCancelling}
          loading={isSubmitting}
        >
          {!isSubmitting && (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isSubmitting ? "Saving Profile..." : "Save Profile Changes"}</span>
        </Button>
      </div>
    </form>
  );
}
