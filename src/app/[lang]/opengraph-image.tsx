import { ImageResponse } from "next/og";

export const alt = "Stride Kids Performance Studio · BUILT TO PERFORM";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#0E0E0E",
          color: "white",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -60,
            top: -40,
            width: 220,
            height: 760,
            background: "#FFD100",
            transform: "rotate(20deg)",
          }}
        />
        <div style={{ fontSize: 34, letterSpacing: 6, color: "#FFD100", fontWeight: 700 }}>
          STRIDE KIDS PERFORMANCE STUDIO
        </div>
        <div style={{ fontSize: 120, fontWeight: 900, fontStyle: "italic", lineHeight: 1, marginTop: 24 }}>
          BUILT TO
        </div>
        <div style={{ fontSize: 120, fontWeight: 900, fontStyle: "italic", lineHeight: 1 }}>PERFORM</div>
        <div style={{ fontSize: 32, marginTop: 36, color: "#cccccc" }}>
          Coming soon · Town in Town, Bangkok · 2027
        </div>
      </div>
    ),
    size,
  );
}
