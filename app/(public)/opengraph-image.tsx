import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/data/queries";

export const alt = "Personal Portfolio & Case Studies";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

/**
 * Dynamic Open Graph / Twitter Card Image Fallback [PRD v2.0 Section 8]
 * Dark-mode default Swiss Minimalist styling aligned with verified dark tokens:
 * Background #040f16, Card #001242, Foreground #F0F8FF, Primary #0094c6,
 * Muted Foreground #94C5E0, Accent #0094c6, Interactive Border #005e7c, Radius 0px.
 */
export default async function OpenGraphImage() {
  const profile = await getProfile();

  const fullName = profile?.full_name || "Muhammad Wijaya";
  const headline = profile?.headline || "Fullstack Dev";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          padding: "48px",
          backgroundColor: "#040f16",
          color: "#F0F8FF",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            height: "100%",
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#001242",
            border: "2px solid #0094c6",
            padding: "56px",
          }}
        >
          {/* Top Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
              }}
            >
              <div
                style={{
                  width: "18px",
                  height: "18px",
                  backgroundColor: "#0094c6",
                }}
              />
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#94C5E0",
                }}
              >
                Personal Portfolio &amp; Case Studies
              </span>
            </div>

            {profile?.open_to_work ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  backgroundColor: "#0094c6",
                  color: "#040f16",
                  padding: "8px 16px",
                  fontSize: "18px",
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                <span>Open to Work</span>
              </div>
            ) : null}
          </div>

          {/* Center: Full Name and Headline */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
            }}
          >
            <div
              style={{
                fontSize: "68px",
                fontWeight: 800,
                letterSpacing: "-0.03em",
                margin: 0,
                color: "#0094c6",
                lineHeight: 1.08,
              }}
            >
              {fullName}
            </div>

            <div
              style={{
                fontSize: "30px",
                fontWeight: 500,
                color: "#F0F8FF",
                margin: 0,
                lineHeight: 1.35,
                maxWidth: "920px",
              }}
            >
              {headline}
            </div>
          </div>

          {/* Bottom Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "2px solid #005e7c",
              paddingTop: "24px",
              fontSize: "20px",
              color: "#94C5E0",
              fontWeight: 500,
            }}
          >
            <span>Explore projects, architecture, and technical case studies</span>
            <span
              style={{
                backgroundColor: "#0094c6",
                color: "#040f16",
                padding: "8px 16px",
                fontSize: "16px",
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              Portfolio
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
