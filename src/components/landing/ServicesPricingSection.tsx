"use client";

import React from "react";
import { Clock, Check, Sparkles, ArrowRight } from "lucide-react";
import { RevealOnScroll } from "./RevealOnScroll";
import { formatCurrency } from "@/lib/utils";
import {
  ShearsIcon,
  VintageBrushIcon,
  VintageRazorIcon,
  RazorIcon,
} from "@/components/BarberIcons";

const servicesList = [
  {
    id: "f0449d18-715b-491b-9110-f453948e59ee",
    name: "Corte Tradicional / Degradê",
    description: "Corte com tesoura e máquina, degradê suave, finalização com pomada e alinhamento do pezinho.",
    duration: 30,
    price: 45,
    popular: false,
    icon: ShearsIcon,
    features: [
      "Lavagem e higienização dos fios",
      "Degradê suave (Low, Mid ou High Fade)",
      "Pezinho alinhado na navalha",
      "Finalização com pomada modeladora matte",
    ],
  },
  {
    id: "94710c86-81ac-4366-972b-18856104bb83",
    name: "Combo Completo: Cabelo + Barba",
    description: "O serviço completo mais pedido da casa. Corte completo com estilização e o ritual da barba terapia com toalha quente.",
    duration: 60,
    price: 75,
    popular: true,
    icon: VintageRazorIcon,
    features: [
      "Corte completo e degradê de alta precisão",
      "Ritual completo de toalha quente",
      "Óleos essenciais e hidratação da barba",
      "Navalhete afiado e massagem facial relaxante",
    ],
  },
  {
    id: "08f44a73-437b-4131-bd64-8df63432bbe6",
    name: "Barba Terapia Premium",
    description: "Toalha quente, óleos essenciais, hidratação profunda da pele, corte na navalha e pós-barba refrescante.",
    duration: 30,
    price: 35,
    popular: false,
    icon: VintageBrushIcon,
    features: [
      "Abertura de poros com toalha quente",
      "Esfoliação e óleos nutritivos",
      "Desenho simétrico na navalha",
      "Pós-barba refrescante anti-irritação",
    ],
  },
  {
    id: "b009d11e-299d-4a44-a5c0-7b2f097c49ad",
    name: "Acabamento & Pezinho",
    description: "Manutenção rápida das linhas de contorno do cabelo e costeletas com navalhete afiado.",
    duration: 15,
    price: 20,
    popular: false,
    icon: RazorIcon,
    features: [
      "Alinhamento da nuca e costeletas",
      "Contorno preciso da linha frontal",
      "Aplicação de loção pós-barba",
      "Ideal para manter o corte impecável entre sessões",
    ],
  },
];

export function ServicesPricingSection() {
  return (
    <section
      id="servicos"
      aria-labelledby="services-pricing-heading"
      className="py-24 px-4 sm:px-6 relative"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <RevealOnScroll className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#f5c542] px-3.5 py-1 rounded-full border border-[#8a652a] bg-[#24170e]">
            Menu de Serviços & Valores
          </span>
          <h2
            id="services-pricing-heading"
            className="font-serif-vintage text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-wide"
          >
            Excelência em Cada Detalhe na Cadeira
          </h2>
          <p className="text-sm sm:text-base text-[#a3968a] leading-relaxed">
            Procedimentos executados com os melhores produtos do mercado, lâminas descartáveis e o cuidado que seu visual merece.
          </p>
        </RevealOnScroll>

        {/* Grid de Serviços */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {servicesList.map((service, index) => {
            const Icon = service.icon;
            return (
              <RevealOnScroll
                key={service.id}
                delay={index * 100}
                direction="up"
                className={`relative rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ${
                  service.popular
                    ? "bg-[#1c130c] border-2 border-[#d4af37] shadow-[0_12px_40px_rgba(212,175,55,0.15)] ring-1 ring-[#d4af37]/40 -translate-y-2"
                    : "bg-[#14100c] border border-[#3d2c1e] hover:border-[#685023] shadow-xl"
                }`}
              >
                {/* Badge Mais Pedido */}
                {service.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-gradient-to-r from-[#d4af37] to-[#f5c542] text-[#0d0d0e] font-oswald text-[10px] font-black uppercase tracking-widest shadow-md">
                    ★ Mais Pedido
                  </div>
                )}

                <div className="space-y-4">
                  {/* Ícone e Duração */}
                  <div className="flex items-center justify-between">
                    <div className="p-3 rounded-xl bg-[#24170e] border border-[#685023] text-[#d4af37]">
                      <Icon className="w-6 h-6 text-[#d4af37]" />
                    </div>
                    <span className="flex items-center gap-1 text-xs text-[#a3968a] bg-[#1a120c] px-2.5 py-1 rounded-lg border border-[#36271a]">
                      <Clock className="w-3.5 h-3.5 text-[#d4af37]" />
                      {service.duration} min
                    </span>
                  </div>

                  <div>
                    <h3 className="font-condensed text-xl sm:text-2xl font-bold uppercase tracking-wide text-white leading-tight">
                      {service.name}
                    </h3>
                    <p className="text-xs text-[#a3968a] mt-1.5 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  {/* Preço */}
                  <div className="pt-2 pb-1 border-y border-[#261b13]">
                    <span className="text-xs text-[#8a796b] block">Valor na bancada</span>
                    <span className="text-3xl font-black font-condensed tracking-wide text-[#f5c542]">
                      {formatCurrency(service.price)}
                    </span>
                  </div>

                  {/* Lista de Itens */}
                  <ul className="space-y-2 text-xs text-[#c4b5a5]">
                    {service.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#d4af37] shrink-0 mt-0.5 stroke-[2.5]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Botão de Agendamento */}
                <div className="pt-6 mt-6">
                  <a
                    href="#agendar"
                    className={`w-full py-3 px-4 rounded-xl font-oswald uppercase text-xs tracking-wider font-bold flex items-center justify-center gap-2 transition-all ${
                      service.popular
                        ? "bg-[#d4af37] hover:bg-[#e2c158] text-[#0d0d0e] shadow-lg shadow-[#d4af37]/20"
                        : "bg-[#24170e] hover:bg-[#332013] text-[#f5c542] border border-[#685023]"
                    }`}
                  >
                    <span>Agendar Este Procedimento</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export default ServicesPricingSection;
