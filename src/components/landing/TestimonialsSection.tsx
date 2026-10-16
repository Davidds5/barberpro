"use client";

import React from "react";
import { Star, Quote } from "lucide-react";
import { testimonials } from "@/data/testimonials";
import { RevealOnScroll } from "./RevealOnScroll";

export function TestimonialsSection() {
  return (
    <section
      id="depoimentos"
      aria-labelledby="testimonials-heading"
      className="py-24 px-4 sm:px-6 relative bg-[#0b0a08] border-y border-[#261b13]"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <RevealOnScroll className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#f5c542] px-3.5 py-1 rounded-full border border-[#8a652a] bg-[#24170e]">
            Avaliações Reais
          </span>
          <h2
            id="testimonials-heading"
            className="font-serif-vintage text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-wide"
          >
            A Palavra de Quem Senta na Nossa Cadeira
          </h2>
          <p className="text-sm sm:text-base text-[#a3968a] leading-relaxed">
            Mais de 480 cortes realizados com nota máxima em pontualidade, atendimento e qualidade do acabamento.
          </p>
        </RevealOnScroll>

        {/* Grid de Depoimentos */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          role="list"
          aria-label="Depoimentos de clientes da Barbearia Guga"
        >
          {testimonials.map((t, index) => (
            <RevealOnScroll
              key={t.id}
              delay={index * 90}
              direction="up"
              as="article"
              role="listitem"
              className="bg-[#14100c] border border-[#3d2c1e] rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-xl hover:border-[#685023] transition-all hover:-translate-y-1"
            >
              <div className="space-y-4">
                {/* Estrelas & Ícone */}
                <div className="flex items-center justify-between">
                  <div className="flex gap-1" aria-label={`${t.stars} de 5 estrelas`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={15}
                        fill="#d4af37"
                        stroke="none"
                        className="text-[#d4af37]"
                      />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-[#4a3625]" />
                </div>

                {/* Badge do Procedimento */}
                <div className="text-[11px] font-semibold text-[#f5c542] bg-[#24170e] px-2.5 py-0.5 rounded-full inline-block border border-[#8a652a]/40">
                  {t.service}
                </div>

                {/* Texto do Depoimento */}
                <blockquote className="text-xs sm:text-sm text-[#d6c7b8] leading-relaxed italic">
                  “{t.text}”
                </blockquote>
              </div>

              {/* Autor */}
              <div className="flex items-center gap-3 pt-5 mt-5 border-t border-[#261b13]">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs text-white shadow-md border border-[#8a652a]"
                  style={{ backgroundColor: t.avatarColor }}
                >
                  {t.initials}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white tracking-wide">
                    {t.name}
                  </h4>
                  <p className="text-[11px] text-[#8a7a6c]">
                    {t.role}
                  </p>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
export default TestimonialsSection;
