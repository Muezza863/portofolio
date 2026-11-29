"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Save,
  ArrowLeft,
  Loader2,
  AlertCircle,
  ExternalLink,
  Code2,
  Star,
  CheckCircle2,
} from "lucide-react";
import {
  createProject,
  updateProject,
  cleanupTempFiles,
} from "@/app/admin/actions/projects";
import {
  ImageUploader,
  GalleryUploader,
  PdfUploader,
  MarkdownEditor,
  CategoryAutocomplete,
  TechStackInput,
} from "@/components/admin";
import {
  generateProjectThumbPath,
  generateProjectGalleryPath,
  generateProjectCaseStudyPath,
} from "@/lib/storage/paths";
import type { Project } from "@/types/database";

interface ProjectFormProps {
  initialData?: Project;
  existingCategories: string[];
  existingTech: string[];
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Unified Project Form Component (Create & Edit) [PRD 4.2 ADM-02, Ticket T-14]
 * - Auto-slug from title (detachable on manual edit)
 * - Autocomplete for category & tech stack
 * - Markdown editor with Write/Preview tabs
 * - Direct Supabase Storage uploaders (thumbnail, gallery, PDF)
 * - Temporary files cleanup upon Cancel [PRD 4.4 #4]
 * - Tag cache revalidation upon save
 */
export function ProjectForm({
  initialData,
  existingCategories,
  existingTech,
}: ProjectFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  // 1. Generate or reuse project_id [PRD 4.4 #1]
  const [projectId] = useState<string>(() => {
    return initialData?.id || crypto.randomUUID();
  });

  // 2. Form state
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [isAutoSlug, setIsAutoSlug] = useState(!initialData); // Auto-sync only for new project until manually edited
  const [summary, setSummary] = useState(initialData?.summary || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [category, setCategory] = useState(initialData?.category || "");
  const [techStack, setTechStack] = useState<string[]>(
    initialData?.tech_stack || []
  );

  // File URLs
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(
    initialData?.thumbnail_url || null
  );
  const [galleryUrls, setGalleryUrls] = useState<string[]>(
    initialData?.gallery_urls || []
  );
  const [pdfUrl, setPdfUrl] = useState<string | null>(
    initialData?.pdf_url || null
  );

  // External URLs & Visibility
  const [demoUrl, setDemoUrl] = useState(initialData?.demo_url || "");
  const [repoUrl, setRepoUrl] = useState(initialData?.repo_url || "");
  const [isFeatured, setIsFeatured] = useState<boolean>(
    initialData?.is_featured ?? false
  );
  const [sortOrder, setSortOrder] = useState<number>(
    initialData?.sort_order ?? 0
  );
  const [status, setStatus] = useState<"draft" | "published">(
    initialData?.status || "draft" // default 'draft' [PRD 0 #5, 5.3]
  );

  // 3. Track newly uploaded files during this form session [PRD 4.4 #4]
  const [newlyUploadedUrls, setNewlyUploadedUrls] = useState<string[]>([]);

  // 4. UI feedback states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function trackNewUpload(url: string) {
    setNewlyUploadedUrls((prev) => [...prev, url]);
  }

  function handleTitleChange(newTitle: string) {
    setTitle(newTitle);
    if (isAutoSlug) {
      setSlug(slugify(newTitle));
    }
  }

  function handleSlugChange(newSlug: string) {
    setSlug(newSlug.toLowerCase());
    setIsAutoSlug(false); // Detach auto-slug sync on user manual edit
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);

    // Basic client validation
    if (!title.trim()) {
      setErrorMessage("Project title is required.");
      return;
    }

    const cleanSlug = slug.trim().toLowerCase();
    if (!cleanSlug) {
      setErrorMessage("Project slug is required.");
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
      setErrorMessage(
        "Invalid slug format. Use only lowercase letters, numbers, and hyphens (e.g. 'my-cool-project')."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        id: projectId,
        title: title.trim(),
        slug: cleanSlug,
        summary: summary.trim() || null,
        content: content.trim() || null,
        category: category.trim() || null,
        tech_stack: techStack,
        thumbnail_url: thumbnailUrl,
        gallery_urls: galleryUrls,
        pdf_url: pdfUrl,
        demo_url: demoUrl.trim() || null,
        repo_url: repoUrl.trim() || null,
        is_featured: isFeatured,
        sort_order: Number.isInteger(Number(sortOrder)) ? Number(sortOrder) : 0,
        status,
      };

      if (isEditing && initialData) {
        const result = await updateProject(initialData.id, payload);
        if (!result.success) {
          setErrorMessage(result.error || "Failed to update project.");
          setIsSubmitting(false);
          return;
        }
      } else {
        const result = await createProject(payload);
        if (!result.success) {
          setErrorMessage(result.error || "Failed to create project.");
          setIsSubmitting(false);
          return;
        }
      }

      // Success: Navigate back to projects list
      router.push("/projects");
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
      setErrorMessage(msg);
      setIsSubmitting(false);
    }
  }

  // Handle Cancel: Cleanup files uploaded during this session [PRD 4.4 #4]
  async function handleCancel() {
    if (newlyUploadedUrls.length > 0) {
      setIsCancelling(true);
      try {
        await cleanupTempFiles(newlyUploadedUrls);
      } catch (err) {
        console.warn("Failed to cleanup temp files on cancel:", err);
      }
    }
    router.push("/projects");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/projects"
            onClick={(e) => {
              if (newlyUploadedUrls.length > 0) {
                e.preventDefault();
                handleCancel();
              }
            }}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-input bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Back to Projects"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              {isEditing ? `Edit: ${initialData?.title}` : "Create New Project"}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isEditing
                ? "Update your project content, assets, and settings."
                : "Fill in project details. Assets are uploaded directly to Supabase Storage."}
            </p>
          </div>
        </div>

        {/* Submit & Cancel Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isSubmitting || isCancelling}
            onClick={handleCancel}
            className="inline-flex h-9 items-center justify-center rounded-xl border border-input bg-background px-4 text-xs font-semibold text-foreground shadow-sm hover:bg-muted disabled:opacity-50 transition-colors"
          >
            {isCancelling ? "Cleaning up..." : "Cancel"}
          </button>

          <button
            type="submit"
            disabled={isSubmitting || isCancelling}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-xs font-semibold text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                <span>{isEditing ? "Save Changes" : "Create Project"}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error message banner */}
      {errorMessage && (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive flex items-start gap-3 animate-in fade-in">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-0.5 flex-1">
            <p className="font-semibold">Unable to save project</p>
            <p className="text-xs opacity-90">{errorMessage}</p>
          </div>
        </div>
      )}

      {/* Section 1: Basic Information */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-6">
        <h2 className="text-base font-bold text-foreground border-b pb-3">
          1. Basic Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Title */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-semibold text-foreground">
              Project Title <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Real-Time Analytics Dashboard"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Slug */}
          <div className="space-y-1.5 md:col-span-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-foreground">
                URL Slug <span className="text-destructive">*</span>
              </label>
              {isAutoSlug && (
                <span className="text-[11px] text-primary">
                  Auto-synced with title
                </span>
              )}
            </div>
            <div className="flex rounded-xl shadow-sm border border-input bg-card overflow-hidden focus-within:ring-2 focus-within:ring-ring">
              <span className="inline-flex items-center px-3 text-xs font-mono text-muted-foreground bg-muted/40 border-r select-none">
                /projects/
              </span>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="real-time-analytics-dashboard"
                disabled={isSubmitting}
                className="w-full bg-transparent px-3 py-2 text-sm font-mono placeholder:text-muted-foreground focus:outline-none"
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Used in public URL. Only lowercase alphanumeric characters and hyphens.
            </p>
          </div>

          {/* Category Autocomplete */}
          <div>
            <CategoryAutocomplete
              value={category}
              onChange={setCategory}
              suggestions={existingCategories}
              disabled={isSubmitting}
            />
          </div>

          {/* Summary */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-sm font-semibold text-foreground">
              Summary (Card Description)
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief 1-2 sentence overview shown on project cards and SEO preview..."
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          {/* Tech Stack Input */}
          <div className="md:col-span-2">
            <TechStackInput
              value={techStack}
              onChange={setTechStack}
              suggestions={existingTech}
              disabled={isSubmitting}
            />
          </div>
        </div>
      </div>

      {/* Section 2: Markdown Content */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-foreground border-b pb-3">
          2. Project Overview &amp; Case Study (Markdown)
        </h2>

        <MarkdownEditor
          value={content}
          onChange={setContent}
          disabled={isSubmitting}
        />
      </div>

      {/* Section 3: Media & Files (Uploaders) */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-6">
        <h2 className="text-base font-bold text-foreground border-b pb-3">
          3. Media &amp; Attachments
        </h2>

        {/* Thumbnail Uploader */}
        <ImageUploader
          label="Project Thumbnail"
          description="Main cover image shown on portfolio cards. JPG, PNG, WebP up to 5 MB."
          value={thumbnailUrl}
          onChange={setThumbnailUrl}
          getTargetPath={(ext) => generateProjectThumbPath(projectId, ext)}
          onNewUpload={trackNewUpload}
          aspectRatio="video"
          disabled={isSubmitting}
        />

        {/* Gallery Uploader */}
        <GalleryUploader
          label="Project Screenshot Gallery"
          description="Screenshots or detail images. Drag or use arrows to change display order."
          value={galleryUrls}
          onChange={setGalleryUrls}
          getTargetPath={(ext) => generateProjectGalleryPath(projectId, ext)}
          onNewUpload={trackNewUpload}
          disabled={isSubmitting}
        />

        {/* Case Study PDF Uploader */}
        <PdfUploader
          label="Case Study PDF Attachment"
          description="Optional deep-dive report or whitepaper. Opens in new tab on public site. Up to 10 MB."
          value={pdfUrl}
          onChange={setPdfUrl}
          getTargetPath={() => generateProjectCaseStudyPath(projectId)}
          onNewUpload={trackNewUpload}
          disabled={isSubmitting}
        />
      </div>

      {/* Section 4: External Links & Publishing Settings */}
      <div className="rounded-2xl border bg-card p-6 shadow-sm space-y-6">
        <h2 className="text-base font-bold text-foreground border-b pb-3">
          4. Publishing &amp; Visibility Settings
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Live Demo URL */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <ExternalLink className="h-4 w-4 text-muted-foreground" />
              <span>Live Demo URL</span>
            </label>
            <input
              type="url"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://example.com"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Repo URL */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <Code2 className="h-4 w-4 text-muted-foreground" />
              <span>Repository URL</span>
            </label>
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/username/repo"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Sort Order */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground">
              Sort Order (Numerical Priority)
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(parseInt(e.target.value, 10) || 0)}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-input bg-card px-3.5 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <p className="text-[11px] text-muted-foreground">
              Smaller numbers appear earlier (e.g. 0, 1, 2).
            </p>
          </div>

          {/* Status Selection (Draft vs Published) */}
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-foreground">
              Publication Status
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStatus("draft")}
                className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition-all ${
                  status === "draft"
                    ? "border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-2 ring-amber-500/20"
                    : "border-input bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                <span>Draft</span>
              </button>

              <button
                type="button"
                onClick={() => setStatus("published")}
                className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition-all ${
                  status === "published"
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/20"
                    : "border-input bg-card text-muted-foreground hover:bg-muted"
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>Published</span>
              </button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {status === "draft"
                ? "Draft projects are hidden from public pages and return 404."
                : "Published projects appear on the public site and sitemap."}
            </p>
          </div>

          {/* Is Featured Toggle */}
          <div className="md:col-span-2 pt-2">
            <label className="flex items-center gap-3 p-3.5 rounded-xl border border-border/80 bg-muted/20 hover:bg-muted/30 cursor-pointer transition-colors select-none">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                disabled={isSubmitting}
                className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
              />
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  <Star className={`h-4 w-4 ${isFeatured ? "fill-yellow-500 text-yellow-500" : "text-muted-foreground"}`} />
                  <span>Featured Project</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Highlight this project on the homepage hero / featured projects section.
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Bottom Save / Cancel bar */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t">
        <button
          type="button"
          disabled={isSubmitting || isCancelling}
          onClick={handleCancel}
          className="inline-flex h-10 items-center justify-center rounded-xl border border-input bg-background px-5 text-sm font-medium text-foreground shadow-sm hover:bg-muted disabled:opacity-50 transition-colors"
        >
          {isCancelling ? "Cleaning up..." : "Cancel"}
        </button>

        <button
          type="submit"
          disabled={isSubmitting || isCancelling}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving Project...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="h-4 w-4" />
              <span>{isEditing ? "Save Project Changes" : "Publish / Save Project"}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
