"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Scissors,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Star,
  CheckCircle2,
} from "lucide-react";
import { RevealOnScroll } from "./RevealOnScroll";
import BarberBadge from "@/components/BarberBadge";

export function HeroSection() {
  return (
    <section
      id="hero"
      aria-label="Apresentação da Barbearia Guga"
      className="relative min-h-[92vh] flex flex-col items-center justify-center pt-32 pb-20 px-4 sm:px-6 overflow-hidden"
    >
      {/* Luz ambiente dourada de fundo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% -5%, rgba(212,175,55,0.12) 0%, transparent 65%), radial-gradient(circle at 10% 40%, rgba(92,56,30,0.18) 0%, transparent 50%)",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto w-full grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
        {/* Coluna de Texto & Proposta de Valor */}
        <RevealOnScroll direction="up" delay={50} className="flex flex-col gap-6 text-center lg:text-left">
          {/* Badge de Destaque */}
          <div className="inline-flex items-center gap-2 self-center lg:self-start px-3.5 py-1.5 rounded-full border border-[#8a652a] bg-[#24170e]/80 text-xs font-semibold text-[#f5c542] shadow-md shadow-black/40">
            <Sparkles size={13} className="text-[#f5c542] animate-pulse" />
            <span className="font-oswald uppercase tracking-widest text-[11px] font-bold">
              Pontualidade Britânica · Sem Filas · Agendamento em 30s
            </span>
          </div>

          {/* Headline de Alto Impacto */}
          <h1 className="font-serif-vintage text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] text-white tracking-wide">
            O corte impecável e a{" "}
            <span
              className="text-[#f5c542]"
              style={{
                background: "linear-gradient(135deg, #f3d898 0%, #d4af37 50%, #997525 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              barba clássica
            </span>{" "}
            no seu tempo
          </h1>

          {/* Subtítulo Claro e Direto */}
          <p className="text-base sm:text-lg text-[#d6c7b8] max-w-xl mx-auto lg:mx-0 leading-relaxed font-sans">
            Toalha quente, navalha afiada e degradê de alta precisão. Na{" "}
            <strong className="font-bold text-white">Barbearia Guga</strong>, seu horário é respeitado no minuto marcado. Escolha seu serviço, reserve online em 30 segundos e receba a confirmação instantânea no seu WhatsApp.
          </p>

          {/* CTAs de Conversão */}
          <div className="flex flex-col sm:flex-row gap-3.5 justify-center lg:justify-start pt-1">
            <a
              id="hero-cta-agendar"
              href="#agendar"
              className="flex items-center justify-center gap-2.5 px-7 py-4 text-sm sm:text-base font-black rounded-xl bg-gradient-to-r from-[#d4af37] via-[#f5c542] to-[#d4af37] text-[#0d0d0e] hover:brightness-110 shadow-[0_10px_30px_rgba(212,175,55,0.25)] transition-all active:scale-[0.98] uppercase tracking-wider font-oswald"
            >
              <Calendar className="w-5 h-5 text-[#0d0d0e]" />
              <span>Agendar Horário na Bancada</span>
              <ArrowRight className="w-4 h-4 text-[#0d0d0e]" />
            </a>

            <a
              id="hero-cta-servicos"
              href="#servicos"
              className="flex items-center justify-center gap-2 px-6 py-4 text-sm sm:text-base font-bold rounded-xl border border-[#4a3625] bg-[#16120e] text-[#f5ede0] hover:border-[#d4af37] hover:bg-[#22160d] transition-colors"
            >
              <span>Ver Serviços & Valores</span>
            </a>
          </div>

          {/* Prova Social Rápida */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2 text-xs text-[#a3968a]">
            <div className="flex items-center gap-1 text-[#f5c542]">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} size={14} fill="currentColor" stroke="none" />
              ))}
              <span className="font-bold text-white ml-1.5 text-sm">5.0</span>
            </div>
            <span className="text-[#4a3625]">•</span>
            <span>+480 clientes atendidos com hora marcada</span>
            <span className="text-[#4a3625]">•</span>
            <span className="text-[#25D366] font-semibold flex items-center gap-1">
              <CheckCircle2 size={13} />
              Zero double-booking garantido
            </span>
          </div>
        </RevealOnScroll>

        {/* Coluna Visual: Showcase da Barbearia com Imagem Real e Cards Flutuantes */}
        <RevealOnScroll direction="scale" delay={120} className="relative flex justify-center items-center">
          <div className="relative w-full max-w-md sm:max-w-lg aspect-[4/5] rounded-3xl overflow-hidden border-2 border-[#5c381e] shadow-[0_20px_50px_rgba(0,0,0,0.9)] vintage-frame">
            {/* Imagem de Fundo de Alta Resolução da Barbearia */}
            <Image
              src="/images/barber-hero.jpg"
              alt="Barbearia Guga atendimento clássico com toalha quente e corte masculino"
              fill
              priority
              className="object-cover brightness-95 contrast-105"
            />

            {/* Vinheta escura clássica sobre a imagem */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0d0b09] via-transparent to-black/30 pointer-events-none" />

            {/* Badge EST. 2024 no topo da imagem */}
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#110f0d]/90 backdrop-blur-md border border-[#8a652a] text-[#f5c542]">
              <Scissors size={13} className="transform -rotate-45" />
              <span className="font-oswald tracking-widest text-[11px] font-bold uppercase">
                Barbearia Guga · São Paulo
              </span>
            </div>

            {/* Card Flutuante 1 (Inferior): Próximo Horário Livre */}
            <div className="absolute bottom-4 left-4 right-4 z-20 p-4 rounded-2xl bg-[#14100c]/95 backdrop-blur-md border border-[#685023] shadow-2xl space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#25D366] animate-pulse" />
                  <span className="font-oswald uppercase text-xs font-bold tracking-wider text-white">
                    Agenda Aberta Hoje
                  </span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#d4af37] px-2 py-0.5 rounded bg-[#2a180d] border border-[#8a652a]">
                  Sem Fila
                </span>
              </div>
              <p className="text-xs text-[#d6c7b8]">
                Próximos horários disponíveis a partir das <strong className="text-white font-bold">14:00</strong>. Escolha sua cadeira e garanta seu horário.
              </p>
              <div className="flex items-center justify-between pt-1 text-[11px] text-[#8a7a6c] border-t border-[#2d2116]">
                <span className="flex items-center gap-1 text-[#f5c542]">
                  <Clock size={12} />
                  Atendimento: 30 a 60 min
                </span>
                <span>Ter a Sáb · 09h às 20h</span>
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>

      {/* Indicador sutil de scroll */}
      <div
        aria-hidden="true"
        className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 opacity-50"
      >
        <span className="text-[9px] uppercase tracking-widest text-[#8a7a6c] font-oswald">
          Rolar para Conhecer
        </span>
        <div className="w-0.5 h-5 bg-[#d4af37] rounded-full animate-bounce" />
      </div>
    </section>
  );
}
export default HeroSection;
