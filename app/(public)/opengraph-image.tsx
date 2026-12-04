import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/data/queries";

export const alt = "Personal Portfolio & Case Studies";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

/**
 * Dynamic Open Graph / Twitter Card Image Fallback [PRD 8, Ticket T-20, T-30]
 * Light-mode Swiss Minimalist styling aligned with verified design tokens:
 * Background #FAFAFA, Card #FFFFFF, Foreground #09090B, Primary #18181B,
 * Muted Foreground #475569, Accent #2563EB, Radius 0px.
 */
export default async function OpenGraphImage() {
  const profile = await getProfile();

  const fullName = profile?.full_name || "Portfolio";
  const headline =
    profile?.headline || "Software Engineer & Full-Stack Developer";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          padding: "48px",
          backgroundColor: "#FAFAFA",
          color: "#09090B",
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
            backgroundColor: "#FFFFFF",
            border: "2px solid #475569",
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
                  backgroundColor: "#2563EB",
                }}
              />
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#475569",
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
                  backgroundColor: "#2563EB",
                  color: "#FFFFFF",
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
                color: "#09090B",
                lineHeight: 1.08,
              }}
            >
              {fullName}
            </div>

            <div
              style={{
                fontSize: "30px",
                fontWeight: 500,
                color: "#475569",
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
              borderTop: "2px solid #E4E4E7",
              paddingTop: "24px",
              fontSize: "20px",
              color: "#475569",
              fontWeight: 500,
            }}
          >
            <span>Explore projects, architecture, and technical case studies</span>
            <span
              style={{
                backgroundColor: "#18181B",
                color: "#FFFFFF",
                padding: "8px 16px",
                fontSize: "16px",
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              Showcase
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
