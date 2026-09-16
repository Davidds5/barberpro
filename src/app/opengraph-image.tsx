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
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0a0a0b",
          backgroundImage:
            "radial-gradient(circle at 50% 50%, #1e140d 0%, #0a0a0b 100%)",
          border: "12px solid #f5c542",
          padding: "40px",
          position: "relative",
          fontFamily: "sans-serif",
        }}
      >
        {/* Central Bold High-Contrast Barber Emblem */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#16100b",
            border: "4px solid #f5c542",
            borderRadius: "40px",
            padding: "36px 80px",
            boxShadow: "0 20px 50px rgba(0,0,0,0.9)",
          }}
        >
          {/* Giant Scissors & Comb SVG */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "110px",
              height: "110px",
              borderRadius: "50%",
              backgroundColor: "#2a1c10",
              border: "4px solid #f5c542",
              marginBottom: "16px",
            }}
          >
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#f5c542"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="6" cy="6" r="3" />
              <circle cx="6" cy="18" r="3" />
              <line x1="20" y1="4" x2="8.12" y2="15.88" />
              <line x1="14.47" y1="14.48" x2="20" y2="20" />
              <line x1="8.12" y1="8.12" x2="12" y2="12" />
            </svg>
          </div>

          {/* Super Bold Large Title */}
          <div
            style={{
              fontSize: "72px",
              fontWeight: 900,
              letterSpacing: "6px",
              textTransform: "uppercase",
              color: "#ffffff",
              margin: "0 0 8px 0",
              lineHeight: 1,
              textShadow: "0 6px 20px rgba(0,0,0,0.9)",
            }}
          >
            WESLEY BARBER
          </div>

          {/* Subtitle Badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#f5c542",
              color: "#0a0a0b",
              fontWeight: 900,
              fontSize: "26px",
              letterSpacing: "4px",
              textTransform: "uppercase",
              padding: "8px 32px",
              borderRadius: "12px",
              marginTop: "8px",
            }}
          >
            BARBEARIA & AGENDAMENTO ONLINE
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
