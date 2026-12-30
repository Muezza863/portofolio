import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

/**
 * Dynamic Apple Touch Icon [Ticket T-30]
 * Uses Minimalism & Swiss tokens: Primary (#040f16), Ice White (#F0F8FF), Accent (#0094c6), radius 0px.
 */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#040f16",
          color: "#F0F8FF",
          fontFamily: "system-ui, -apple-system, sans-serif",
          fontSize: 96,
          fontWeight: 800,
          letterSpacing: "-0.04em",
          position: "relative",
        }}
      >
        <span>P</span>
        <div
          style={{
            position: "absolute",
            right: 24,
            bottom: 24,
            width: 28,
            height: 28,
            backgroundColor: "#0094c6",
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}
