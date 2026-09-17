import React from "react";
import Image from "next/image";

interface BarberEmblemProps {
  className?: string;
  size?: number;
}

export default function BarberEmblem({ className = "", size = 64 }: BarberEmblemProps) {
  return (
    <div
      className={`relative shrink-0 flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src="/images/logo-guga-gold.png"
        alt="Barbearia Guga"
        width={size}
        height={size}
        className="w-full h-full object-contain filter drop-shadow-[0_2px_8px_rgba(212,175,55,0.3)]"
        priority
      />
    </div>
  );
}
