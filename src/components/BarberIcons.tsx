import React from "react";

export function MustacheIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 15.5c-1.5 0-2.5-.5-3.5-1.5-1.5-1.5-3.5-2-5.5-1.5-1 .3-1.8.8-2 1.5-.3 1 0 2 .8 2.5 2 1.2 4.2 1.5 6.5.5 1.2-.5 2.5-1 3.7-1 1.2 0 2.5.5 3.7 1 2.3 1 4.5.7 6.5-.5.8-.5 1.1-1.5.8-2.5-.2-.7-1-1.2-2-1.5-2-.5-4 0-5.5 1.5-1 1-2 1.5-3.5 1.5z" />
    </svg>
  );
}

export function RazorIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Cabo da navalha de madeira/osso */}
      <path d="M3 19l8-8" strokeWidth="2.2" />
      <path d="M3 21c-.6 0-1-.4-1-1v-1l8-8 2 2-8 8H3z" fill="currentColor" fillOpacity="0.25" />
      {/* Lâmina aberta de aço */}
      <path d="M11 11l9-3.5c1.2-.5 2.2.5 1.7 1.7L18.2 18l-7.2-7z" fill="currentColor" fillOpacity="0.2" />
      <line x1="11" y1="11" x2="18.2" y2="18" strokeWidth="2.2" />
      {/* Rebite central em latão */}
      <circle cx="11" cy="11" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function ShearsIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <line x1="20" y1="4" x2="8.12" y2="15.88" />
      <line x1="14.47" y1="14.48" x2="20" y2="20" />
      <line x1="8.12" y1="8.12" x2="12" y2="12" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </svg>
  );
}

export function BeardBrushIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Cabo de madeira entalhada */}
      <path d="M8 15h8v4a3 3 0 01-3 3h-2a3 3 0 01-3-3v-4z" fill="currentColor" fillOpacity="0.2" />
      <path d="M7 13h10v2H7z" fill="currentColor" />
      {/* Cerdas densas de barbearia */}
      <path d="M7 13C6 9 8 3 12 3s6 6 5 10H7z" fill="currentColor" fillOpacity="0.15" />
      <line x1="10" y1="6" x2="10" y2="10" strokeDasharray="1 1" />
      <line x1="12" y1="5" x2="12" y2="10" strokeDasharray="1 1" />
      <line x1="14" y1="6" x2="14" y2="10" strokeDasharray="1 1" />
    </svg>
  );
}

export function ClipperIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Corpo da máquina vintage de metal */}
      <rect x="7" y="7" width="10" height="14" rx="2" fill="currentColor" fillOpacity="0.2" />
      {/* Pente de dentes de aço */}
      <path d="M7 7V3h2v4M11 7V3h2v4M15 7V3h2v4" />
      <line x1="7" y1="7" x2="17" y2="7" strokeWidth="2.2" />
      <circle cx="12" cy="14" r="1.5" fill="currentColor" />
      {/* Alavanca de ajuste */}
      <path d="M17 10h2v4h-2" />
    </svg>
  );
}
