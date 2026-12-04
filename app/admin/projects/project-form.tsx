"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileEdit,
  Save,
  Star,
} from "lucide-react";
import {
  cleanupTempFiles,
  createProject,
  updateProject,
} from "@/app/admin/actions/projects";
import {
  CategoryAutocomplete,
  GalleryUploader,
  ImageUploader,
  MarkdownEditor,
  PdfUploader,
  TechStackInput,
} from "@/components/admin";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import {
  generateProjectCaseStudyPath,
  generateProjectGalleryPath,
  generateProjectThumbPath,
} from "@/lib/storage/paths";
import type { Project } from "@/types/database";

interface ProjectFormProps {
  initialData?: Project;
  existingCategories: string[];
  existingTech: string[];
}

interface FormErrorItem {
  fieldId: string;
  label: string;
  message: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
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
 * Unified Project Form Component (Create & Edit) [PRD 4.2 ADM-02, Ticket T-14]
 * - Auto-slug from title (detachable on manual edit)
 * - Autocomplete for category & tech stack
 * - Markdown editor with Write/Preview tabs
 * - Direct Supabase Storage uploaders (thumbnail, gallery, PDF)
 * - Focusable error summary + inline aria-describedby errors + preserved input
 * - Temporary files cleanup upon Cancel [PRD 4.4 #4]
 */
export function ProjectForm({
  initialData,
  existingCategories,
  existingTech,
}: ProjectFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const isEditing = Boolean(initialData);

  // 1. Generate or reuse project_id [PRD 4.4 #1]
  const [projectId] = useState<string>(() => {
    return initialData?.id || crypto.randomUUID();
  });

  // 2. Form state
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [isAutoSlug, setIsAutoSlug] = useState(!initialData);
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
    initialData?.status || "draft"
  );

  // 3. Track newly uploaded files during this form session [PRD 4.4 #4]
  const [newlyUploadedUrls, setNewlyUploadedUrls] = useState<string[]>([]);

  // 4. UI feedback & validation states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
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

  function handleTitleChange(newTitle: string) {
    setTitle(newTitle);
    clearFieldError("title");
    if (isAutoSlug) {
      setSlug(slugify(newTitle));
      clearFieldError("slug");
    }
  }

  function handleSlugChange(newSlug: string) {
    setSlug(newSlug.toLowerCase());
    setIsAutoSlug(false);
    clearFieldError("slug");
  }

  function validateForm(): {
    errors: Record<string, string>;
    items: FormErrorItem[];
    cleanSlug: string;
  } {
    const errors: Record<string, string> = {};
    const items: FormErrorItem[] = [];

    if (!title.trim()) {
      const msg = "Project title is required.";
      errors.title = msg;
      items.push({
        fieldId: "project-title",
        label: "Project Title",
        message: msg,
      });
    }

    const cleanSlug = slug.trim().toLowerCase();
    if (!cleanSlug) {
      const msg = "URL slug is required.";
      errors.slug = msg;
      items.push({
        fieldId: "project-slug",
        label: "URL Slug",
        message: msg,
      });
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
      const msg =
        "Use only lowercase letters, numbers, and hyphens (e.g. 'my-cool-project').";
      errors.slug = msg;
      items.push({
        fieldId: "project-slug",
        label: "URL Slug",
        message: msg,
      });
    }

    if (demoUrl.trim() && !isValidHttpUrl(demoUrl.trim())) {
      const msg = "Live Demo URL must start with http:// or https://.";
      errors.demoUrl = msg;
      items.push({
        fieldId: "project-demo-url",
        label: "Live Demo URL",
        message: msg,
      });
    }

    if (repoUrl.trim() && !isValidHttpUrl(repoUrl.trim())) {
      const msg = "Repository URL must start with http:// or https://.";
      errors.repoUrl = msg;
      items.push({
        fieldId: "project-repo-url",
        label: "Repository URL",
        message: msg,
      });
    }

    return { errors, items, cleanSlug };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const { errors, items, cleanSlug } = validateForm();
    if (items.length > 0) {
      setFieldErrors(errors);
      setErrorSummaryItems(items);
      setErrorTriggerCount((c) => c + 1);
      toast({
        title: "Validation required",
        description: `Please fix ${items.length} ${items.length === 1 ? "issue" : "issues"} before saving.`,
        type: "error",
      });
      return;
    }

    setFieldErrors({});
    setErrorSummaryItems([]);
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

      const result =
        isEditing && initialData
          ? await updateProject(initialData.id, payload)
          : await createProject(payload);

      if (!result.success) {
        const msg =
          result.error ||
          (isEditing
            ? "Failed to update project."
            : "Failed to create project.");
        setServerError(msg);
        setErrorTriggerCount((c) => c + 1);
        setIsSubmitting(false);
        toast({
          title: "Unable to save project",
          description: msg,
          type: "error",
        });
        return;
      }

      toast({
        title: isEditing ? "Project updated" : "Project created",
        description: `"${payload.title}" saved successfully (${payload.status}).`,
        type: "success",
      });
      router.push("/projects");
      router.refresh();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setServerError(msg);
      setErrorTriggerCount((c) => c + 1);
      setIsSubmitting(false);
      toast({
        title: "Unable to save project",
        description: msg,
        type: "error",
      });
    }
  }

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

  const hasErrors = Boolean(serverError) || errorSummaryItems.length > 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-5xl space-y-8">
      {/* Top Header & Actions */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/projects"
            onClick={(e) => {
              if (newlyUploadedUrls.length > 0) {
                e.preventDefault();
                handleCancel();
              }
            }}
            className={buttonVariants({ variant: "outline", size: "icon" })}
            title="Back to Projects"
            aria-label="Back to Projects"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              {isEditing ? `Edit: ${initialData?.title}` : "Create New Project"}
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {isEditing
                ? "Update your project content, assets, and settings."
                : "Fill in project details. Assets are uploaded directly to Supabase Storage."}
            </p>
          </div>
        </div>

        {/* Submit & Cancel Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isSubmitting || isCancelling}
            loading={isCancelling}
            onClick={handleCancel}
          >
            {isCancelling ? "Cleaning up..." : "Cancel"}
          </Button>

          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting || isCancelling}
            loading={isSubmitting}
          >
            {!isSubmitting && <Save className="h-4 w-4" aria-hidden="true" />}
            <span>
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Project"}
            </span>
          </Button>
        </div>
      </div>

      {/* Focusable Error Summary Banner */}
      {hasErrors && (
        <div
          ref={errorSummaryRef}
          role="alert"
          tabIndex={-1}
          aria-labelledby="project-error-summary-title"
          className="border border-destructive bg-destructive/5 p-4 text-sm text-destructive focus:outline-none focus-visible:ring-2 focus-visible:ring-destructive"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0"
              aria-hidden="true"
            />
            <div className="flex-1 space-y-2">
              <h2
                id="project-error-summary-title"
                className="font-semibold text-destructive"
              >
                {errorSummaryItems.length > 0
                  ? `Please fix ${errorSummaryItems.length} ${errorSummaryItems.length === 1 ? "field" : "fields"} below`
                  : "Unable to save project"}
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

      {/* Section 1: Basic Information */}
      <Card variant="outlined" padding="lg" className="space-y-6">
        <h2 className="border-b border-border pb-3 text-base font-bold text-foreground">
          1. Basic Information
        </h2>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Title */}
          <div className="space-y-1.5 md:col-span-2">
            <label
              htmlFor="project-title"
              className="block text-sm font-semibold text-foreground"
            >
              Project Title <span className="text-destructive">*</span>
            </label>
            <Input
              id="project-title"
              type="text"
              required
              value={title}
              error={Boolean(fieldErrors.title)}
              aria-describedby={
                fieldErrors.title ? "project-title-error" : undefined
              }
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. Real-Time Analytics Dashboard"
              disabled={isSubmitting}
            />
            {fieldErrors.title && (
              <p
                id="project-title-error"
                className="text-xs font-medium text-destructive"
              >
                {fieldErrors.title}
              </p>
            )}
          </div>

          {/* Slug */}
          <div className="space-y-1.5 md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="project-slug"
                className="text-sm font-semibold text-foreground"
              >
                URL Slug <span className="text-destructive">*</span>
              </label>
              {isAutoSlug && (
                <span className="text-xs font-medium text-primary">
                  Auto-synced with title
                </span>
              )}
            </div>
            <div
              className={`flex min-h-11 overflow-hidden border bg-card focus-within:ring-2 ${
                fieldErrors.slug
                  ? "border-destructive focus-within:ring-destructive/20"
                  : "border-input focus-within:border-primary focus-within:ring-primary/20"
              }`}
            >
              <span className="inline-flex select-none items-center border-r border-border bg-muted px-3 font-mono text-xs text-muted-foreground">
                /projects/
              </span>
              <input
                id="project-slug"
                type="text"
                required
                value={slug}
                aria-invalid={Boolean(fieldErrors.slug) || undefined}
                aria-describedby={
                  fieldErrors.slug
                    ? "project-slug-error project-slug-help"
                    : "project-slug-help"
                }
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="real-time-analytics-dashboard"
                disabled={isSubmitting}
                className="min-h-11 w-full bg-transparent px-3 py-2 font-mono text-base text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>
            {fieldErrors.slug && (
              <p
                id="project-slug-error"
                className="text-xs font-medium text-destructive"
              >
                {fieldErrors.slug}
              </p>
            )}
            <p id="project-slug-help" className="text-xs text-muted-foreground">
              Used in public URL. Only lowercase alphanumeric characters and
              hyphens.
            </p>
          </div>

          {/* Category Autocomplete */}
          <div className="md:col-span-2">
            <CategoryAutocomplete
              id="project-category"
              value={category}
              onChange={setCategory}
              suggestions={existingCategories}
              disabled={isSubmitting}
            />
          </div>

          {/* Summary */}
          <div className="space-y-1.5 md:col-span-2">
            <label
              htmlFor="project-summary"
              className="block text-sm font-semibold text-foreground"
            >
              Summary (Card Description)
            </label>
            <Textarea
              id="project-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief 1-2 sentence overview shown on project cards and SEO preview..."
              disabled={isSubmitting}
              className="min-h-[88px] resize-none"
            />
          </div>

          {/* Tech Stack Input */}
          <div className="md:col-span-2">
            <TechStackInput
              id="project-tech-stack"
              value={techStack}
              onChange={setTechStack}
              suggestions={existingTech}
              disabled={isSubmitting}
            />
          </div>
        </div>
      </Card>

      {/* Section 2: Markdown Content */}
      <Card variant="outlined" padding="lg" className="space-y-4">
        <h2 className="border-b border-border pb-3 text-base font-bold text-foreground">
          2. Project Overview &amp; Case Study (Markdown)
        </h2>

        <MarkdownEditor
          id="project-content"
          value={content}
          onChange={setContent}
          disabled={isSubmitting}
        />
      </Card>

      {/* Section 3: Media & Files (Uploaders) */}
      <Card variant="outlined" padding="lg" className="space-y-6">
        <h2 className="border-b border-border pb-3 text-base font-bold text-foreground">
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
          description="Screenshots or detail images. Use the arrow buttons to change display order."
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
      </Card>

      {/* Section 4: External Links & Publishing Settings */}
      <Card variant="outlined" padding="lg" className="space-y-6">
        <h2 className="border-b border-border pb-3 text-base font-bold text-foreground">
          4. Publishing &amp; Visibility Settings
        </h2>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Live Demo URL */}
          <div className="space-y-1.5">
            <label
              htmlFor="project-demo-url"
              className="flex items-center gap-1.5 text-sm font-semibold text-foreground"
            >
              <ExternalLink
                className="h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <span>Live Demo URL</span>
            </label>
            <Input
              id="project-demo-url"
              type="url"
              value={demoUrl}
              error={Boolean(fieldErrors.demoUrl)}
              aria-describedby={
                fieldErrors.demoUrl ? "project-demo-url-error" : undefined
              }
              onChange={(e) => {
                setDemoUrl(e.target.value);
                clearFieldError("demoUrl");
              }}
              placeholder="https://example.com"
              disabled={isSubmitting}
            />
            {fieldErrors.demoUrl && (
              <p
                id="project-demo-url-error"
                className="text-xs font-medium text-destructive"
              >
                {fieldErrors.demoUrl}
              </p>
            )}
          </div>

          {/* Repo URL */}
          <div className="space-y-1.5">
            <label
              htmlFor="project-repo-url"
              className="flex items-center gap-1.5 text-sm font-semibold text-foreground"
            >
              <Code2
                className="h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <span>Repository URL</span>
            </label>
            <Input
              id="project-repo-url"
              type="url"
              value={repoUrl}
              error={Boolean(fieldErrors.repoUrl)}
              aria-describedby={
                fieldErrors.repoUrl ? "project-repo-url-error" : undefined
              }
              onChange={(e) => {
                setRepoUrl(e.target.value);
                clearFieldError("repoUrl");
              }}
              placeholder="https://github.com/username/repo"
              disabled={isSubmitting}
            />
            {fieldErrors.repoUrl && (
              <p
                id="project-repo-url-error"
                className="text-xs font-medium text-destructive"
              >
                {fieldErrors.repoUrl}
              </p>
            )}
          </div>

          {/* Sort Order */}
          <div className="space-y-1.5">
            <label
              htmlFor="project-sort-order"
              className="block text-sm font-semibold text-foreground"
            >
              Sort Order (Numerical Priority)
            </label>
            <Input
              id="project-sort-order"
              type="number"
              value={sortOrder}
              aria-describedby="project-sort-order-help"
              onChange={(e) => setSortOrder(parseInt(e.target.value, 10) || 0)}
              disabled={isSubmitting}
            />
            <p
              id="project-sort-order-help"
              className="text-xs text-muted-foreground"
            >
              Smaller numbers appear earlier (e.g. 0, 1, 2).
            </p>
          </div>

          {/* Status Selection (Draft vs Published) */}
          <div className="space-y-1.5">
            <span
              id="project-status-label"
              className="block text-sm font-semibold text-foreground"
            >
              Publication Status
            </span>
            <div
              role="group"
              aria-labelledby="project-status-label"
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                aria-pressed={status === "draft"}
                onClick={() => setStatus("draft")}
                disabled={isSubmitting}
                className={`flex min-h-11 items-center justify-center gap-2 border px-3 py-2 text-xs font-semibold transition-colors ${
                  status === "draft"
                    ? "border-warning bg-warning/10 text-warning"
                    : "border-input bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <FileEdit className="h-4 w-4" aria-hidden="true" />
                <span>Draft</span>
              </button>

              <button
                type="button"
                aria-pressed={status === "published"}
                onClick={() => setStatus("published")}
                disabled={isSubmitting}
                className={`flex min-h-11 items-center justify-center gap-2 border px-3 py-2 text-xs font-semibold transition-colors ${
                  status === "published"
                    ? "border-success bg-success/10 text-success"
                    : "border-input bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Published</span>
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              {status === "draft"
                ? "Draft projects are hidden from public pages and return 404."
                : "Published projects appear on the public site and sitemap."}
            </p>
          </div>

          {/* Is Featured Toggle */}
          <div className="pt-2 md:col-span-2">
            <label
              htmlFor="project-is-featured"
              className="flex min-h-11 cursor-pointer select-none items-center gap-3 border border-input bg-muted/20 p-3.5 transition-colors hover:bg-muted/40"
            >
              <input
                id="project-is-featured"
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                disabled={isSubmitting}
                className="h-5 w-5 border-input accent-primary focus:ring-2 focus:ring-ring"
              />
              <div className="space-y-0.5">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <Star
                    className={`h-4 w-4 ${isFeatured ? "fill-primary text-primary" : "text-muted-foreground"}`}
                    aria-hidden="true"
                  />
                  <span>Featured Project</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Highlight this project on the homepage hero / featured projects
                  section.
                </p>
              </div>
            </label>
          </div>
        </div>
      </Card>

      {/* Bottom Save / Cancel bar */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting || isCancelling}
          loading={isCancelling}
          onClick={handleCancel}
        >
          {isCancelling ? "Cleaning up..." : "Cancel"}
        </Button>

        <Button
          type="submit"
          disabled={isSubmitting || isCancelling}
          loading={isSubmitting}
        >
          {!isSubmitting && (
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {isSubmitting
              ? "Saving Project..."
              : isEditing
                ? "Save Project Changes"
                : "Publish / Save Project"}
          </span>
        </Button>
      </div>
    </form>
  );
}
