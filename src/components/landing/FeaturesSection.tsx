"use client";

import React from "react";
import Image from "next/image";
import { Clock, ShieldCheck, Flame, Coffee, Sparkles } from "lucide-react";
import { RevealOnScroll } from "./RevealOnScroll";

const features = [
  {
    icon: Clock,
    title: "Pontualidade Britânica",
    description:
      "Respeitamos o seu tempo como você respeita o seu compromisso. Se o seu horário foi marcado para as 15:00, às 15:00 você estará na cadeira. Sem salas de espera lotadas.",
  },
  {
    icon: Flame,
    title: "Toalha Quente & Navalha",
    description:
      "O clássico ritual com óleos essenciais, massagem facial e navalhete de precisão. Suavidade para a pele e zero irritação após o corte.",
  },
  {
    icon: ShieldCheck,
    title: "Biossegurança Rigorosa",
    description:
      "Lâminas descartáveis abertas na sua frente a cada cliente, tesouras esterilizadas e higienização completa da bancada após cada procedimento.",
  },
  {
    icon: Coffee,
    title: "Conforto & Café Espresso",
    description:
      "Poltrona retrô reclinável de couro nobre, ambiente 100% climatizado, trilha sonora refinada e aquele café espresso cortesia enquanto você relaxa.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="diferenciais"
      aria-labelledby="features-heading"
      className="py-24 px-4 sm:px-6 relative bg-[#0b0a08] border-y border-[#261b13]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Lado Esquerdo: Imagem da Bancada / Ação */}
          <RevealOnScroll direction="scale" delay={50} className="relative order-2 lg:order-1">
            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border-2 border-[#5c381e] shadow-2xl vintage-frame">
              <Image
                src="/images/barber-action.jpg"
                alt="Barbeiro profissional cuidando do corte com toalha quente e lâmina de precisão"
                fill
                className="object-cover brightness-95 contrast-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b09] via-transparent to-black/30 pointer-events-none" />

              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-[#14100c]/95 backdrop-blur-md border border-[#685023]">
                <p className="font-serif-vintage italic text-xs text-[#f5c542]">
                  “A barbearia clássica não é apenas sobre cortar cabelo, é sobre como você se sente ao levantar da cadeira.”
                </p>
                <span className="font-oswald text-[10px] uppercase tracking-wider text-[#a3968a] block mt-1">
                  — Wesley, Mestre Barbeiro
                </span>
              </div>
            </div>
          </RevealOnScroll>

          {/* Lado Direito: Os 4 Pilares */}
          <RevealOnScroll direction="up" delay={100} className="space-y-8 order-1 lg:order-2">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#f5c542] px-3.5 py-1 rounded-full border border-[#8a652a] bg-[#24170e]">
                Padrão Barbearia Guga
              </span>
              <h2
                id="features-heading"
                className="font-serif-vintage text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-wide mt-3"
              >
                Por Que os Nossos Clientes Nunca Mais Trocam de Cadeira
              </h2>
              <p className="text-sm sm:text-base text-[#a3968a] mt-3 leading-relaxed">
                Combinamos as melhores tradições da barbearia artesanal com tecnologia moderna de agendamento em tempo real.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {features.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-5 rounded-2xl bg-[#14100c] border border-[#2b1f15] hover:border-[#685023] transition-colors space-y-2.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#24170e] border border-[#685023] flex items-center justify-center text-[#d4af37]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-condensed text-lg sm:text-xl font-bold uppercase tracking-wide text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#a3968a] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
export default FeaturesSection;
