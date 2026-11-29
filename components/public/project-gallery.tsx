"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";

interface ProjectGalleryProps {
  images: string[];
  projectTitle: string;
}

/**
 * Public Project Gallery Grid & Lightbox [PRD 4.1 PUB-03, Ticket T-19]
 * - Displays screenshot gallery with fallback alt={projectTitle} [PRD 4.1 PUB-03]
 * - Interactive lightbox with keyboard navigation (ESC, arrows)
 */
export function ProjectGallery({ images, projectTitle }: ProjectGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (activeIndex === null) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev !== null && prev > 0 ? prev - 1 : images.length - 1
        );
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev !== null && prev < images.length - 1 ? prev + 1 : 0
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, images.length]);

  if (!images || images.length === 0) {
    return null;
  }

  return (
    <section aria-label="Project Gallery" className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
          Gallery &amp; Screenshots
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Click any image to expand full view.
        </p>
      </div>

      {/* Grid of gallery thumbnails */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {images.map((url, index) => {
          const altText = `${projectTitle} - Screenshot ${index + 1}`;

          return (
            <button
              key={`${url}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group relative aspect-video w-full rounded-2xl border border-border/80 bg-muted/40 overflow-hidden shadow-sm hover:shadow-md hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all text-left"
            >
              <Image
                src={url}
                alt={altText}
                fill
                unoptimized
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-background/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-background/90 backdrop-blur px-3 py-1 text-xs font-semibold text-foreground shadow-sm">
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Expand</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image Preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-md p-4 animate-in fade-in duration-200"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute top-5 right-5 z-20 rounded-full bg-muted/80 p-2 text-foreground hover:bg-muted transition-colors shadow"
            aria-label="Close Preview"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Navigation Controls */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) =>
                    prev !== null && prev > 0 ? prev - 1 : images.length - 1
                  )
                }
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-muted/80 p-2 text-foreground hover:bg-muted transition-colors shadow"
                aria-label="Previous Image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) =>
                    prev !== null && prev < images.length - 1 ? prev + 1 : 0
                  )
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 rounded-full bg-muted/80 p-2 text-foreground hover:bg-muted transition-colors shadow"
                aria-label="Next Image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          {/* Expanded Image */}
          <div className="relative max-h-[85vh] max-w-[90vw] aspect-video w-[1000px] overflow-hidden rounded-2xl border border-border shadow-2xl bg-card">
            <Image
              src={images[activeIndex]}
              alt={`${projectTitle} - Screenshot ${activeIndex + 1}`}
              fill
              unoptimized
              sizes="90vw"
              className="object-contain"
            />
          </div>

          {/* Caption */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-background/80 backdrop-blur px-4 py-1.5 text-xs font-mono font-medium text-foreground shadow">
            {activeIndex + 1} / {images.length}
          </div>
        </div>
      )}
    </section>
  );
}
