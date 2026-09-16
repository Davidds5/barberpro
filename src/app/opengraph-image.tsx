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
          justifyContent: "space-between",
          backgroundColor: "#0d0d0e",
          backgroundImage: "radial-gradient(circle at 50% 30%, #24170e 0%, #0d0d0e 85%)",
          padding: "50px 60px",
          fontFamily: "sans-serif",
          position: "relative",
          border: "8px solid #d4af37",
        }}
      >
        {/* Top Badges & Vintage Trim */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              backgroundColor: "#20140c",
              border: "2px solid #8a652a",
              padding: "8px 24px",
              borderRadius: "999px",
            }}
          >
            <span style={{ color: "#f5c542", fontSize: "20px", fontWeight: "bold" }}>
              EST. 2024
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#18130f",
              border: "1px solid #4a3625",
              padding: "8px 20px",
              borderRadius: "999px",
            }}
          >
            <span style={{ color: "#c4b5a5", fontSize: "18px", letterSpacing: "2px" }}>
              HORA MARCADA • SEM FILAS
            </span>
          </div>
        </div>

        {/* Center: Main Logo & Slogan */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            marginTop: "10px",
            marginBottom: "10px",
          }}
        >
          {/* Barber Scissors Icon */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "90px",
              height: "90px",
              borderRadius: "50%",
              backgroundColor: "#1c140e",
              border: "3px solid #f5c542",
              marginBottom: "16px",
            }}
          >
            <svg
              width="50"
              height="50"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#f5c542"
              strokeWidth="2"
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

          <h1
            style={{
              fontSize: "64px",
              fontWeight: 900,
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "#ffffff",
              margin: 0,
              lineHeight: 1,
              textShadow: "0 4px 12px rgba(0,0,0,0.8)",
            }}
          >
            WESLEY BARBER
          </h1>

          <p
            style={{
              fontSize: "24px",
              color: "#f5c542",
              letterSpacing: "3px",
              textTransform: "uppercase",
              fontWeight: 700,
              marginTop: "14px",
              marginBottom: "0px",
            }}
          >
            Cortes na Regua • Barba Terapia • Estilo Classico
          </p>

          <p
            style={{
              fontSize: "20px",
              color: "#c4b5a5",
              marginTop: "10px",
              maxWidth: "800px",
            }}
          >
            Agende seu horario online em 30 segundos e garanta sua cadeira!
          </p>
        </div>

        {/* Bottom Bar: Location & Button */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            borderTop: "1px solid #36271a",
            paddingTop: "20px",
          }}
        >
          <span style={{ color: "#9ca3af", fontSize: "18px" }}>
            Av. Principal, 1000 - Sao Paulo, SP
          </span>

          <div
            style={{
              backgroundColor: "#f5c542",
              color: "#0a0a0b",
              fontWeight: "bold",
              fontSize: "18px",
              padding: "10px 28px",
              borderRadius: "10px",
              letterSpacing: "1px",
            }}
          >
            AGENDAR HORARIO AGORA
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
