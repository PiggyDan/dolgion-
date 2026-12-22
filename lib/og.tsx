import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const ogSize = { width: 1200, height: 630 };

/** Plain-text social card in the site's palette, shared by all pages. */
export function ogCard({ kicker, title }: { kicker: string; title: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0a0a0b",
          color: "#ededef",
          fontFamily: "sans-serif",
          borderTop: "6px solid #8fb2ff",
        }}
      >
        <div style={{ display: "flex", fontSize: 26, color: "#8b8b94", letterSpacing: 3, textTransform: "uppercase" }}>{kicker}</div>
        <div style={{ display: "flex", fontSize: title.length > 60 ? 60 : 76, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2 }}>{title}</div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#a1a1aa" }}>
          <span>{profile.name} ({profile.officialName})</span>
          <span>{profile.location}</span>
        </div>
      </div>
    ),
    ogSize,
  );
}
