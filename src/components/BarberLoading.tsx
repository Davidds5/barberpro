"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Scissors, Sparkles, Clock, Calendar } from "lucide-react";
import BarberEmblem from "@/components/BarberEmblem";

interface BarberLoadingProps {
  message?: string;
  submessage?: string;
  showSkeleton?: boolean;
}

const DEFAULT_MESSAGES = [
  "Preparando a bancada e alinhando navalhetes...",
  "Consultando horários disponíveis em tempo real...",
  "Carregando serviços e valores da Barbearia Guga...",
  "Quase pronto para o seu atendimento sem filas...",
];

export function BarberLoading({
  message,
  submessage = "Barbearia Guga · Atendimento com Hora Marcada",
  showSkeleton = true,
}: BarberLoadingProps) {
  const [currentMsgIndex, setCurrentMsgIndex] = useState(0);

  useEffect(() => {
    if (message) return;
    const interval = setInterval(() => {
      setCurrentMsgIndex((prev) => (prev + 1) % DEFAULT_MESSAGES.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [message]);

  const displayMessage = message || DEFAULT_MESSAGES[currentMsgIndex];

  return (
    <div className="w-full min-h-[65vh] flex flex-col items-center justify-center py-12 px-4 transition-colors duration-300">
      {/* 1. Emblema Central Dourado com Anel Giratório Vintage */}
      <div className="relative flex items-center justify-center mb-6">
        {/* Glow de fundo âmbar/dourado */}
        <div className="absolute -inset-4 bg-gradient-to-r from-[#d4af37]/20 via-[#5c381e]/30 to-[#d4af37]/20 rounded-full blur-xl animate-pulse" />

        {/* Anel Externo Giratório Dourado e Couro */}
        <div className="w-24 h-24 rounded-full border-2 border-[#36281e] border-t-[#d4af37] border-r-[#f5c542] animate-spin" />

        {/* Círculo Central com o Logo BarberEmblem */}
        <div className="absolute w-16 h-16 rounded-2xl bg-[#14100c] border border-[#685023] shadow-2xl flex items-center justify-center text-[#d4af37]">
          <BarberEmblem size={42} />
        </div>

        {/* Ponto de brilho vintage */}
        <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-br from-[#d4af37] to-[#8a652a] flex items-center justify-center shadow-lg shadow-black/80 animate-bounce">
          <Scissors className="w-3.5 h-3.5 text-[#0d0d0e] transform -rotate-45" />
        </div>
      </div>

      {/* 2. Textos de Status com Tipografia Nítida */}
      <div className="text-center max-w-md mx-auto mb-8 animate-in fade-in duration-300">
        <h3 className="font-condensed text-lg sm:text-xl font-bold text-white tracking-wider uppercase mb-1">
          {displayMessage}
        </h3>
        <p className="text-xs text-[#a3968a] font-medium flex items-center justify-center gap-1.5 font-serif-vintage italic">
          <span className="w-1.5 h-1.5 rounded-full bg-[#d4af37] animate-ping" />
          {submessage}
        </p>
      </div>

      {/* 3. Skeleton Preview da Barbearia (Prevenção de Cumulative Layout Shift) */}
      {showSkeleton && (
        <div className="w-full max-w-3xl mx-auto space-y-4 opacity-40 pointer-events-none select-none">
          {/* Skeleton Header do fluxo */}
          <div className="h-16 rounded-2xl bg-[#14100c] border border-[#2b1f15] relative overflow-hidden flex items-center px-4 gap-3">
            <div className="w-8 h-8 rounded-full bg-[#24170e] animate-pulse" />
            <div className="space-y-1.5 flex-1">
              <div className="h-4 w-48 bg-[#24170e] rounded animate-pulse" />
              <div className="h-3 w-64 bg-[#1b120b] rounded animate-pulse" />
            </div>
          </div>

          {/* Skeleton 2 Cards de Serviços */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="h-28 rounded-xl bg-[#14100c] border border-[#2b1f15] p-4 flex gap-3 relative overflow-hidden">
              <div className="w-10 h-10 rounded-lg bg-[#24170e] animate-pulse shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-32 bg-[#24170e] rounded animate-pulse" />
                <div className="h-3 w-full bg-[#1b120b] rounded animate-pulse" />
                <div className="h-3 w-20 bg-[#d4af37]/20 rounded animate-pulse" />
              </div>
            </div>
            <div className="h-28 rounded-xl bg-[#14100c] border border-[#2b1f15] p-4 flex gap-3 relative overflow-hidden">
              <div className="w-10 h-10 rounded-lg bg-[#24170e] animate-pulse shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-4 w-32 bg-[#24170e] rounded animate-pulse" />
                <div className="h-3 w-full bg-[#1b120b] rounded animate-pulse" />
                <div className="h-3 w-20 bg-[#d4af37]/20 rounded animate-pulse" />
              </div>
            </div>
          </div>

          {/* Skeleton Carrossel de Datas */}
          <div className="flex gap-2 overflow-hidden py-1">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="w-16 h-18 rounded-xl bg-[#14100c] border border-[#2b1f15] animate-pulse shrink-0"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
export default BarberLoading;
