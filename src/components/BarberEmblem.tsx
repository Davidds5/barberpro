import React from "react";

interface BarberEmblemProps {
  className?: string;
  size?: number;
}

export default function BarberEmblem({ className = "", size = 64 }: BarberEmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
    >
      <defs>
        {/* Gradiente de Ouro Velho / Latão */}
        <linearGradient id="goldVintage" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f3d898" />
          <stop offset="25%" stopColor="#d4af37" />
          <stop offset="50%" stopColor="#aa7c11" />
          <stop offset="75%" stopColor="#e5c158" />
          <stop offset="100%" stopColor="#875f0a" />
        </linearGradient>

        <linearGradient id="metalDark" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e1812" />
          <stop offset="100%" stopColor="#0e0b08" />
        </linearGradient>
      </defs>

      {/* Círculo de fundo preto/couro */}
      <circle cx="60" cy="60" r="56" fill="url(#metalDark)" />

      {/* Borda externa com acabamento em ouro velho */}
      <circle cx="60" cy="60" r="56" stroke="url(#goldVintage)" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="51" stroke="url(#goldVintage)" strokeWidth="1" strokeDasharray="2 3" opacity="0.8" />
      <circle cx="60" cy="60" r="46" stroke="url(#goldVintage)" strokeWidth="1.5" />

      {/* Tesoura e Navalha cruzadas clássicas */}
      <g transform="translate(60, 56)">
        {/* Tesoura inclinada */}
        <g transform="rotate(-38)">
          <path
            d="M-3 -24 L-2 4 L-5 14 C-8 16 -10 21 -8 24 C-6 27 -1 27 1 24 C2 22 2 17 -1 14 L0 4 L1 -24 Z"
            fill="url(#goldVintage)"
          />
          <circle cx="-3" cy="20" r="3.5" fill="#120e0a" stroke="url(#goldVintage)" strokeWidth="1" />
        </g>

        {/* Navalha inclinada */}
        <g transform="rotate(38)">
          <path
            d="M-1 -25 C4 -20 5 -5 2 6 L-2 20 C-3 23 -1 26 2 26 C4 26 6 24 6 22 L2 6 C5 -5 4 -20 -1 -25 Z"
            fill="url(#goldVintage)"
          />
          <line x1="-1" y1="6" x2="3" y2="6" stroke="#120e0a" strokeWidth="1" />
        </g>

        {/* Pino central de latão */}
        <circle cx="0" cy="0" r="2.5" fill="#f3d898" stroke="#664604" strokeWidth="0.8" />
      </g>

      {/* Bigode clássico sob o cruzamento */}
      <path
        d="M60 74 C56 71 50 71 45 74 C41 76.5 40 80 43 81 C47 82 52 80 56 77 C58 75.5 59 74.5 60 74 C61 74.5 62 75.5 64 77 C68 80 73 82 77 81 C80 80 79 76.5 75 74 C70 71 64 71 60 74 Z"
        fill="url(#goldVintage)"
      />

      {/* Detalhes de Estrelas de Tradição */}
      <polygon points="60,20 62,24 66,24.5 63,27.5 64,31.5 60,29 56,31.5 57,27.5 54,24.5 58,24" fill="url(#goldVintage)" />
      <circle cx="34" cy="36" r="1.5" fill="url(#goldVintage)" />
      <circle cx="86" cy="36" r="1.5" fill="url(#goldVintage)" />
      <circle cx="28" cy="60" r="1.5" fill="url(#goldVintage)" />
      <circle cx="92" cy="60" r="1.5" fill="url(#goldVintage)" />

      {/* Texto arqueado / Selo EST. 2024 */}
      <text
        x="60"
        y="96"
        textAnchor="middle"
        fill="url(#goldVintage)"
        fontSize="7.5"
        fontWeight="bold"
        letterSpacing="2.5"
        fontFamily="serif"
      >
        EST. 2024
      </text>
    </svg>
  );
}
