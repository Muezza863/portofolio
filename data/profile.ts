import type { Profile } from "@/types/portfolio";

/**
 * Static Profile Configuration [PRD v2.0 Section 4.2 & 5]
 * Edit this file directly to update your name, headline, bio, avatar, CV,
 * contact email, availability status, and social links.
 *
 * Local asset conventions:
 * - Avatar image: place in public/images/profile/avatar.webp -> "/images/profile/avatar.webp"
 * - CV document:  place in public/docs/profile/cv.pdf         -> "/docs/profile/cv.pdf"
 */
export const profileData: Profile = {
  full_name: "Your Name",
  headline: "Software Engineer & Full-Stack Developer",
  bio: "Building fast, accessible web applications and clean software architecture. Replace this bio and profile metadata in data/profile.ts.",
  avatar_url: null,
  cv_pdf_url: null,
  contact_email: "you@example.com",
  open_to_work: true,
  social_links: {
    // github: "https://github.com/your-username",
    // linkedin: "https://linkedin.com/in/your-username",
    // twitter: "https://x.com/your-username",
    // website: "https://domain.com",
  },
  updated_at: "2026-12-29T00:00:00.000Z",
};
