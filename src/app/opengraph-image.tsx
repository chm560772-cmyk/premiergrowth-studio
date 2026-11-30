import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt = "premiergrowth — Full-Stack Developer & Software Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #111115 0%, #1a1b26 50%, #0d0e15 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          fontFamily: "sans-serif",
          color: "#ffffff",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Subtle decorative glow */}
        <div
          style={{
            position: "absolute",
            top: "-150px",
            right: "-150px",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(125,132,239,0.35) 0%, rgba(0,0,0,0) 70%)",
            filter: "blur(60px)",
          }}
        />

        {/* Top Brand Tag */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "12px",
              background: "#7d84ef",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: "bold",
              color: "#ffffff",
            }}
          >
            p
          </div>
          <span style={{ fontSize: "28px", fontWeight: "700", letterSpacing: "-0.5px" }}>
            premiergrowth
          </span>
          <span
            style={{
              marginLeft: "16px",
              background: "rgba(125,132,239,0.2)",
              border: "1px solid rgba(125,132,239,0.4)",
              color: "#a4abff",
              padding: "6px 16px",
              borderRadius: "999px",
              fontSize: "14px",
              fontFamily: "monospace",
              textTransform: "uppercase",
              letterSpacing: "1px",
            }}
          >
            Available for Projects
          </span>
        </div>

        {/* Main Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <h1
            style={{
              fontSize: "64px",
              fontWeight: "800",
              lineHeight: 1.1,
              letterSpacing: "-2px",
              margin: 0,
              maxWidth: "950px",
            }}
          >
            Building Digital Experiences.
          </h1>
          <p
            style={{
              fontSize: "24px",
              color: "#9ca3af",
              lineHeight: 1.4,
              margin: 0,
              maxWidth: "850px",
            }}
          >
            Full-Stack Developer · Python Automation · Next.js · React 19 · REST APIs & Custom Software
          </p>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#818cf8",
          }}
        >
          <span>https://premiergrowth.studio</span>
          <span style={{ color: "#9ca3af" }}>Worldwide Remote Engineering</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
