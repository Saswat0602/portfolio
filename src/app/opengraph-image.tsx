import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: "#060911",
          backgroundImage:
            "radial-gradient(ellipse 75% 60% at 85% 15%, rgba(56, 189, 248, 0.18), transparent 60%), linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 32px 32px, 32px 32px",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 20,
            color: "#38bdf8",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          <span>SDE 1 · Full-Stack &amp; Applied AI</span>
          <span style={{ color: "#94a3b8" }}>saswat.dev</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 68,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              lineHeight: 1.04,
            }}
          >
            Saswat Ranjan Mohanty
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#cbd5e1",
              lineHeight: 1.4,
              maxWidth: "960px",
            }}
          >
            Engineering scalable Next.js / NestJS systems, React Native mobile apps,
            AWS Bedrock RAG pipelines, and autonomous AI agents.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "16px",
            fontSize: 18,
            color: "#94a3b8",
          }}
        >
          <span>Next.js 16</span>
          <span>·</span>
          <span>TypeScript</span>
          <span>·</span>
          <span>AWS Bedrock</span>
          <span>·</span>
          <span>LangGraph &amp; pgvector</span>
          <span>·</span>
          <span>Bhubaneswar, India</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
