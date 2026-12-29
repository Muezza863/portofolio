import type { Profile } from "@/types/portfolio";

/**
 * Static Profile Configuration [PRD v2.0 Section 4.2 & 5]
 * Edit this file directly to update your name, headline, bio, avatar, CV,
 * contact email, availability status, and social links.
 *
 * Local asset conventions:
 * - Avatar image: replace public/images/profile/FOTO-DUMMY.png with your real photo
 * - CV document:  place in public/docs/profile/cv.pdf -> "/docs/profile/cv.pdf"
 */
export const profileData: Profile = {
  full_name: "Muhammad Wijaya",
  headline: "Fullstack Dev",
  bio: "I architect and build end-to-end web applications—combining responsive, accessible frontends with reliable APIs, databases, and scalable backend systems.",
  avatar_url: "/images/profile/FOTO-DUMMY.png",
  cv_pdf_url: null,
  contact_email: "hello@muhammadwijaya.com",
  open_to_work: true,
  social_links: {
    // github: "https://github.com/your-username",
    // linkedin: "https://linkedin.com/in/your-username",
    // twitter: "https://x.com/your-username",
    // website: "https://muhammadwijaya.com",
  },
  updated_at: "2026-12-29T00:00:00.000Z",
};
