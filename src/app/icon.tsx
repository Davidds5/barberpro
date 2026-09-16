import { ImageResponse } from "next/og";

export const size = {
  width: 64,
  height: 64,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#140e0a",
          borderRadius: "16px",
          border: "2px solid #f5c542",
          color: "#f5c542",
          fontWeight: 900,
          fontSize: "28px",
          fontFamily: "serif",
          letterSpacing: "1px",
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
