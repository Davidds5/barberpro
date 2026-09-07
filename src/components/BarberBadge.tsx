import React from "react";
import { Scissors } from "lucide-react";

export default function BarberBadge({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dimensions = {
    sm: "w-9 h-9",
    md: "w-11 h-11",
    lg: "w-14 h-14",
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-7 h-7",
  };

  return (
    <div
      className={`${dimensions[size]} rounded-xl bg-gradient-to-b from-[#5c341b] via-[#3a2213] to-[#24140b] border-2 border-[#8b5a2b] flex items-center justify-center shadow-lg shadow-black/60 relative shrink-0 ring-1 ring-[#d4a24e]/30`}
    >
      <div className="absolute inset-0.5 rounded-lg border border-[#d4a24e]/20 pointer-events-none"></div>
      <Scissors className={`${iconSizes[size]} text-[#d4a24e] transform -rotate-45 drop-shadow`} />
    </div>
  );
}
