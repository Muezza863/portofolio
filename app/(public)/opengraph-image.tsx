import { ImageResponse } from "next/og";
import { getProfile } from "@/lib/data/queries";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

/**
 * Dynamic Open Graph / Twitter Card Image Fallback [PRD 8, Ticket T-20]
 * Generates an SVG/PNG preview card with profile name and headline.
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
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090b",
          backgroundImage:
            "radial-gradient(circle at 25px 25px, #27272a 2%, transparent 0%), radial-gradient(circle at 75px 75px, #27272a 2%, transparent 0%)",
          backgroundSize: "100px 100px",
          padding: "80px",
          color: "#fafafa",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        {/* Top Branding Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            style={{
              width: "16px",
              height: "16px",
              borderRadius: "50%",
              backgroundColor: "#10b981",
            }}
          />
          <span
            style={{
              fontSize: "20px",
              fontWeight: 600,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: "#a1a1aa",
            }}
          >
            Personal Portfolio &amp; Case Studies
          </span>
        </div>

        {/* Center: Full Name and Headline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          <h1
            style={{
              fontSize: "64px",
              fontWeight: 900,
              letterSpacing: "-0.03em",
              margin: 0,
              color: "#ffffff",
              lineHeight: 1.1,
            }}
          >
            {fullName}
          </h1>

          <p
            style={{
              fontSize: "28px",
              fontWeight: 500,
              color: "#d4d4d8",
              margin: 0,
              lineHeight: 1.4,
              maxWidth: "900px",
            }}
          >
            {headline}
          </p>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #27272a",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#71717a",
          }}
        >
          <span>Explore projects, case studies, and code</span>
          <span style={{ color: "#10b981", fontWeight: 600 }}>
            {profile?.open_to_work ? "● Open to Work" : ""}
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
