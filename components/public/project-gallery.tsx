"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ProjectGalleryProps {
  images: string[];
  projectTitle: string;
}

/**
 * Public Project Gallery Grid & Accessible Modal Lightbox [PRD 4.1 PUB-03, Ticket T-19, T-27]
 * - Fixed aspect-video gallery thumbnails (reserves space -> zero CLS)
 * - Fallback alt attribute uses projectTitle [PRD 4.1 PUB-03, 7.3]
 * - Uses shared Base UI Dialog (focus moves inside on open, Tab/Shift+Tab trapped, Esc closes,
 *   finalFocus restores focus directly back to the opener thumbnail button)
 * - Radius 0px, zero shadows, crisp borders, >= 44x44px interactive controls
 */
export function ProjectGallery({ images, projectTitle }: ProjectGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const isOpen = activeIndex !== null;

  // Arrow key navigation while dialog is open (Esc & Tab trap handled natively by Base UI Dialog)
  useEffect(() => {
    if (!isOpen || images.length <= 1) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev !== null && prev > 0 ? prev - 1 : images.length - 1
        );
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev !== null && prev < images.length - 1 ? prev + 1 : 0
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, images.length]);

  if (!images || images.length === 0) {
    return null;
  }

  return (
    <section aria-label="Project Gallery" className="space-y-6">
      <div className="space-y-1">
        <h2 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Gallery &amp; Screenshots
        </h2>
        <p className="text-base text-muted-foreground">
          Select any screenshot to view it enlarged.
        </p>
      </div>

      {/* Fixed-ratio grid of gallery thumbnails */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {images.map((url, index) => {
          const altText = `${projectTitle} - Screenshot ${index + 1}`;

          return (
            <button
              key={`${url}-${index}`}
              type="button"
              onClick={(e) => {
                openerRef.current = e.currentTarget;
                setActiveIndex(index);
              }}
              aria-label={`Open screenshot ${index + 1} of ${images.length} for ${projectTitle}`}
              className="group relative aspect-video w-full rounded-none border border-input bg-muted overflow-hidden transition-[border-color,transform] [transition-duration:var(--motion-duration-hover)] [transition-timing-function:var(--motion-ease-out)] hover:border-primary hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 text-left cursor-pointer"
            >
              <Image
                src={url}
                alt={altText}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 560px"
                className="object-cover"
              />

              <span className="absolute bottom-3 right-3 inline-flex min-h-9 items-center gap-1.5 rounded-none border border-input bg-card px-2.5 py-1 text-xs font-semibold text-foreground opacity-90 group-hover:opacity-100 group-hover:border-primary transition-opacity [transition-duration:var(--motion-duration-hover)]">
                <Maximize2 aria-hidden="true" className="size-3.5" />
                <span>Expand</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Accessible Lightbox Dialog with Focus Trap & Opener Focus Restore */}
      <Dialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) {
            setActiveIndex(null);
          }
        }}
      >
        <DialogContent
          size="xl"
          finalFocus={() => openerRef.current ?? true}
          aria-describedby="gallery-dialog-caption"
        >
          <DialogHeader>
            <DialogTitle>{projectTitle}</DialogTitle>
            <DialogDescription id="gallery-dialog-caption">
              {activeIndex !== null
                ? `Screenshot ${activeIndex + 1} of ${images.length}`
                : "Screenshot preview"}
            </DialogDescription>
          </DialogHeader>

          {activeIndex !== null && (
            <div className="mt-4 space-y-4">
              {/* Fixed-ratio expanded image */}
              <div className="relative aspect-video w-full overflow-hidden rounded-none border border-input bg-muted">
                <Image
                  src={images[activeIndex]}
                  alt={`${projectTitle} - Screenshot ${activeIndex + 1}`}
                  fill
                  unoptimized
                  sizes="90vw"
                  className="object-contain"
                />
              </div>

              {/* Navigation Bar inside Dialog (all controls >= 44x44px, Tab trapped inside) */}
              {images.length > 1 && (
                <div className="flex items-center justify-between gap-4 pt-2 border-t border-border">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev !== null && prev > 0 ? prev - 1 : images.length - 1
                      )
                    }
                    aria-label="Previous screenshot"
                  >
                    <ChevronLeft aria-hidden="true" className="size-4" />
                    <span>Previous</span>
                  </Button>

                  <span className="font-mono text-xs font-semibold text-muted-foreground">
                    {activeIndex + 1} / {images.length}
                  </span>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setActiveIndex((prev) =>
                        prev !== null && prev < images.length - 1 ? prev + 1 : 0
                      )
                    }
                    aria-label="Next screenshot"
                  >
                    <span>Next</span>
                    <ChevronRight aria-hidden="true" className="size-4" />
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
