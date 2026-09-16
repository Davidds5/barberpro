import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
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
          backgroundColor: "#140e0a",
          border: "6px solid #f5c542",
          borderRadius: "44px",
          color: "#f5c542",
          fontWeight: 900,
          fontSize: "76px",
          fontFamily: "serif",
          letterSpacing: "3px",
        }}
      >
        WC
      </div>
    ),
    {
      ...size,
    }
  );
}
