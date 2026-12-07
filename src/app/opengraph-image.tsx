import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Ritualis — Daily Habit Studio";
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
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #09090B 0%, #141418 55%, #09090B 100%)",
          padding: "60px",
          fontFamily: "sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-100px",
            left: "150px",
            width: "520px",
            height: "520px",
            borderRadius: "50%",
            background: "rgba(255, 92, 74, 0.2)",
            filter: "blur(120px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-100px",
            right: "150px",
            width: "500px",
            height: "500px",
            borderRadius: "50%",
            background: "rgba(245, 185, 66, 0.16)",
            filter: "blur(120px)",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(17, 17, 20, 0.94)",
            border: "2px solid rgba(255, 92, 74, 0.3)",
            borderRadius: "36px",
            padding: "50px 80px",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.8)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "90px",
              height: "90px",
              borderRadius: "24px",
              background: "linear-gradient(135deg, #232329 0%, #09090B 100%)",
              border: "2px solid rgba(255, 92, 74, 0.45)",
              marginBottom: "24px",
              fontSize: "44px",
              color: "#FAFAFA",
              fontWeight: 900,
            }}
          >
            ✓
          </div>

          <div
            style={{
              fontSize: "64px",
              fontWeight: 900,
              letterSpacing: "-0.03em",
              color: "#FAFAFA",
              display: "flex",
              alignItems: "center",
            }}
          >
            Ritual
            <span style={{ color: "#FF5C4A" }}>is</span>
          </div>

          <div
            style={{
              fontSize: "18px",
              fontWeight: 800,
              letterSpacing: "0.24em",
              color: "#F5B942",
              textTransform: "uppercase",
              marginTop: "10px",
            }}
          >
            DAILY HABIT STUDIO
          </div>

          <div
            style={{
              fontSize: "20px",
              color: "#A1A1AA",
              marginTop: "20px",
              maxWidth: "700px",
              textAlign: "center",
              lineHeight: 1.4,
            }}
          >
            Make checking in the best part of your day • 14-Day Grids • 90-Day Heatmaps • Streak Shields
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
