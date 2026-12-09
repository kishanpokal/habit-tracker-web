import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Ritualis: Daily Habit Studio";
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
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#EEF3F8",
          padding: "56px",
          fontFamily: "sans-serif",
          color: "#111524",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "2px solid #111524",
            paddingBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "10px",
                background: "#111524",
                border: "3px solid #1E449E",
                color: "#F26457",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 900,
              }}
            >
              ✓
            </div>
            <div style={{ fontSize: "34px", fontWeight: 900, letterSpacing: "-0.03em" }}>
              Ritual<span style={{ color: "#C53024" }}>is</span>
            </div>
          </div>

          <div
            style={{
              fontSize: "18px",
              fontWeight: 800,
              color: "#1E449E",
              border: "1.5px solid #1E449E",
              padding: "8px 16px",
              borderRadius: "8px",
            }}
          >
            DAILY HABIT STUDIO
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            background: "#FFFFFF",
            border: "1.5px solid #111524",
            borderRadius: "14px",
            padding: "44px 48px",
          }}
        >
          <div style={{ fontSize: "58px", fontWeight: 900, lineHeight: 1.06, letterSpacing: "-0.03em" }}>
            Keep the daily rhythm, without the guilt.
          </div>
          <div style={{ fontSize: "24px", color: "#4A5568", marginTop: "20px", lineHeight: 1.4 }}>
            Boolean stamps, numeric counters, 2 weekly Streak Shields, Pomodoro studio, Codex journal, and 75 progression badges.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "17px",
            fontWeight: 700,
            color: "#4A5568",
          }}
        >
          <div style={{ display: "flex", gap: "18px" }}>
            <span>Today Board</span>
            <span>Focus Studio</span>
            <span>Codex Journal</span>
          </div>
          <div style={{ display: "flex", gap: "18px", color: "#C53024" }}>
            <span>75 Badges</span>
            <span>20 Templates</span>
            <span>13 Charts</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
