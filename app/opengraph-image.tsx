import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Utilora — free online tools for everyday tasks";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 88, background: "#f5faf6", color: "#17211d", fontFamily: "Arial" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 38, fontWeight: 700, color: "#176f4d" }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: "#176f4d", color: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>u</div>
          utilora.
        </div>
        <div style={{ marginTop: 54, fontSize: 72, lineHeight: 1.08, fontWeight: 700 }}>Free online tools.</div>
        <div style={{ marginTop: 12, fontSize: 72, lineHeight: 1.08, fontWeight: 700, color: "#176f4d" }}>Made for everyone.</div>
        <div style={{ marginTop: 34, fontSize: 30, color: "#59665e" }}>PDF · Images · Text · Calculators · Everyday tasks</div>
      </div>
    ),
    { ...size }
  );
}
