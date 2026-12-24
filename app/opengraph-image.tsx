import { ImageResponse } from "next/og";

// The picture shown when a link to the site is shared.
export const alt = "TAA Tennis: courts, lessons and partners around Boston";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 70, padding: 90, background: "#0a5c40", color: "white" }}>
        <svg width="300" height="300" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="48" fill="#d8ef4e" />
          <path d="M18 14q26 36 0 72M82 14q-26 36 0 72" fill="none" stroke="white" strokeWidth="6" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 96, fontWeight: 700 }}>TAA Tennis</div>
          <div style={{ fontSize: 46, color: "#dff584", width: 620 }}>Courts, lessons and partners around Boston</div>
        </div>
      </div>
    ),
    size
  );
}
