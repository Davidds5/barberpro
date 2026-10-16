"use client";

import React from "react";
import BookingWizard from "@/components/booking/BookingWizard";
import { RevealOnScroll } from "./RevealOnScroll";
import { Calendar, ShieldCheck, Sparkles } from "lucide-react";

export function BookingSection() {
  return (
    <section
      id="agendar"
      aria-labelledby="booking-heading"
      className="py-24 px-4 sm:px-6 relative"
    >
      <div className="max-w-4xl mx-auto">
        {/* Header da Seção de Agendamento */}
        <RevealOnScroll className="text-center mb-12 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#8a652a] bg-[#24170e] text-xs font-semibold text-[#f5c542]">
            <Sparkles size={13} className="text-[#f5c542]" />
            <span className="font-oswald uppercase tracking-widest text-[11px] font-bold">
              Agendamento em Tempo Real
            </span>
          </div>

          <h2
            id="booking-heading"
            className="font-serif-vintage text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-wide"
          >
            Garanta Sua Cadeira em 30 Segundos
          </h2>

          <p className="text-sm sm:text-base text-[#a3968a] max-w-xl mx-auto leading-relaxed">
            Selecione o corte ou barba, escolha a data e o melhor horário disponível. Confirmação instantânea e direta no WhatsApp sem login.
          </p>
        </RevealOnScroll>

        {/* Wizard Interativo Completo Integrado */}
        <div className="relative">
          <BookingWizard isEmbedded={true} />
        </div>
      </div>
    </section>
  );
}
export default BookingSection;
