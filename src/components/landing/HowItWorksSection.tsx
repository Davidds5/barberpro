"use client";

import React from "react";
import { Scissors, Calendar, MessageSquare, ArrowRight } from "lucide-react";
import { RevealOnScroll } from "./RevealOnScroll";

const steps = [
  {
    step: "01",
    title: "Escolha o Serviço",
    description:
      "Corte degradê navalhado, barba terapia completa com toalha quente, combo ou acabamento. Preços e durações 100% transparentes na bancada.",
    icon: Scissors,
  },
  {
    step: "02",
    title: "Selecione o Horário Livre",
    description:
      "Veja os horários vagos dos próximos 14 dias atualizados em tempo real pelo nosso algoritmo. Sem risco de double-booking ou encaixes improvisados.",
    icon: Calendar,
  },
  {
    step: "03",
    title: "Confirmação no WhatsApp",
    description:
      "Informe apenas seu nome e WhatsApp. Receba na hora o ticket de agendamento com opção de cancelamento ou reagendamento com 1 clique.",
    icon: MessageSquare,
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="como-funciona"
      aria-labelledby="how-it-works-heading"
      className="py-24 px-4 sm:px-6 relative bg-[#0b0a08] border-y border-[#261b13]"
    >
      <div className="max-w-6xl mx-auto">
        {/* Cabeçalho da Seção */}
        <RevealOnScroll className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#f5c542] px-3.5 py-1 rounded-full border border-[#8a652a] bg-[#24170e]">
            Experiência Sem Burocracia
          </span>
          <h2
            id="how-it-works-heading"
            className="font-serif-vintage text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-wide"
          >
            Como Funciona em 3 Passos Simples
          </h2>
          <p className="text-sm sm:text-base text-[#a3968a] leading-relaxed">
            Eliminamos a perda de tempo na recepção e as mensagens não respondidas no WhatsApp. Você tem o controle total do seu horário na palma da mão.
          </p>
        </RevealOnScroll>

        {/* Grid de 3 Passos */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <RevealOnScroll
                key={item.step}
                delay={index * 120}
                direction="up"
                className="relative bg-[#14100c] border border-[#3d2c1e] rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xl hover:border-[#8a652a] transition-all group hover:-translate-y-1"
              >
                {/* Linha decorativa de topo */}
                <div className="h-1 w-12 bg-gradient-to-r from-[#d4af37] to-transparent rounded-full mb-6 group-hover:w-20 transition-all duration-300" />

                <div className="space-y-4">
                  {/* Número e Ícone */}
                  <div className="flex items-center justify-between">
                    <span className="font-oswald text-3xl sm:text-4xl font-black text-[#d4af37]/40 group-hover:text-[#d4af37] transition-colors">
                      {item.step}
                    </span>
                    <div className="w-12 h-12 rounded-xl bg-[#24170e] border border-[#685023] flex items-center justify-center text-[#f5c542] group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>

                  <h3 className="font-condensed text-xl sm:text-2xl font-bold uppercase tracking-wider text-white">
                    {item.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#b8aba0] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-[#24170e] flex items-center justify-between text-xs text-[#d4af37] font-semibold">
                  <span>Passo {index + 1} de 3</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
              </RevealOnScroll>
            );
          })}
        </div>

        {/* Botão de Ação abaixo dos passos */}
        <RevealOnScroll delay={350} className="mt-12 text-center">
          <a
            href="#agendar"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#d4af37] hover:bg-[#e2c158] text-[#0d0d0e] font-oswald uppercase tracking-wider text-sm font-bold shadow-lg shadow-[#d4af37]/20 transition-all"
          >
            <span>Experimente o Agendamento Agora</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </RevealOnScroll>
      </div>
    </section>
  );
}
export default HowItWorksSection;
