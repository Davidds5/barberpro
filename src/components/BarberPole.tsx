import React from "react";

interface BarberPoleProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function BarberPole({ size = "md", className = "" }: BarberPoleProps) {
  const sizes = {
    sm: { width: "w-5", height: "h-14", cap: "h-2 w-6" },
    md: { width: "w-8", height: "h-24", cap: "h-2.5 w-9" },
    lg: { width: "w-11", height: "h-36", cap: "h-3.5 w-12" },
  };

  const currentSize = sizes[size];

  return (
    <div className={`flex flex-col items-center shrink-0 ${className}`}>
      {/* Suporte e Tampa superior metálica cromada */}
      <div className={`${currentSize.cap} rounded-t-full bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-600 shadow-md border-t border-white/40`}></div>
      <div className="w-full h-1 bg-zinc-700"></div>

      {/* Cilindro de vidro com listras vermelhas, brancas e azuis animadas */}
      <div
        className={`${currentSize.width} ${currentSize.height} barber-pole-animated relative overflow-hidden shadow-inner border-x border-zinc-800/80`}
      >
        {/* Reflexo do vidro */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/30 via-transparent to-black/40 pointer-events-none"></div>
      </div>

      {/* Tampa inferior metálica cromada */}
      <div className="w-full h-1 bg-zinc-700"></div>
      <div className={`${currentSize.cap} rounded-b-full bg-gradient-to-t from-zinc-200 via-zinc-400 to-zinc-600 shadow-md border-b border-black/40`}></div>
    </div>
  );
}
