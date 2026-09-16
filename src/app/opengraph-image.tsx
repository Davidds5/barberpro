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
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0a0a0b",
          position: "relative",
        }}
      >
        {/*
          IMPORTANTE: O WhatsApp recorta um quadrado 1:1 no centro da imagem (630x630).
          Todo o monograma 'WC' fica contido dentro de 480x480 no centro exato para NUNCA cortar!
        */}
        <div
          style={{
            width: "460px",
            height: "460px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#140e0a",
            border: "8px solid #f5c542",
            borderRadius: "50%",
            boxShadow: "0 0 60px rgba(245, 197, 66, 0.25), inset 0 0 40px rgba(0, 0, 0, 0.8)",
            position: "relative",
          }}
        >
          {/* Tesoura minimalista dourada no topo do emblema */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "4px",
            }}
          >
            <svg
              width="44"
              height="44"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#f5c542"
              strokeWidth="2.2"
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

          {/* MONOGRAMA CENTRAL GIGANTE 'WC' */}
          <div
            style={{
              fontSize: "150px",
              fontWeight: 900,
              letterSpacing: "4px",
              lineHeight: "120px",
              color: "#f5c542",
              fontFamily: "serif",
              textShadow: "0 4px 15px rgba(0, 0, 0, 0.9)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            WC
          </div>

          {/* Faixa inferior do selo */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#2a1c11",
              border: "2px solid #8a652a",
              borderRadius: "999px",
              padding: "6px 24px",
              marginTop: "12px",
            }}
          >
            <span
              style={{
                color: "#ffffff",
                fontSize: "18px",
                fontWeight: 800,
                letterSpacing: "3px",
                textTransform: "uppercase",
              }}
            >
              BARBEARIA
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
