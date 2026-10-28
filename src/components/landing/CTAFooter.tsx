"use client";

import React from "react";
import Link from "next/link";
import {
  Calendar,
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import BarberEmblem from "@/components/BarberEmblem";
import { RevealOnScroll } from "./RevealOnScroll";

const BARBER_ADDRESS =
  process.env.NEXT_PUBLIC_BARBER_ADDRESS || "Av. Principal, 1000 - Centro, São Paulo";

interface CTAFooterProps {
  barberPhone?: string;
}

export function CTAFooter({ barberPhone }: CTAFooterProps) {
  const rawPhone = (barberPhone ?? process.env.NEXT_PUBLIC_BARBER_PHONE ?? "11999998888").replace(/\D/g, "");
  const displayPhone = rawPhone.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3")
    || rawPhone.replace(/^(\d{2})(\d{4})(\d{4})$/, "($1) $2-$3");
  const currentYear = new Date().getFullYear();

  return (
    <>
      {/* SEÇÃO CTA FINAL (Compacta e Direta) */}
      <section
        id="cta-final"
        aria-labelledby="cta-heading"
        className="py-14 sm:py-16 px-4 sm:px-6 relative overflow-hidden bg-gradient-to-b from-[#0b0a08] to-[#120e0b]"
      >
        {/* Glow Dourado Sutil */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 100%, rgba(212,175,55,0.12) 0%, transparent 70%)",
          }}
        />

        <RevealOnScroll
          direction="page"
          delay={50}
          className="relative z-10 max-w-2xl mx-auto text-center space-y-6"
        >
          <div className="flex justify-center">
            <div className="w-12 h-12 rounded-xl bg-[#24170e] border border-[#8a652a] flex items-center justify-center shadow-lg shadow-black/80">
              <BarberEmblem size={32} />
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-oswald uppercase tracking-widest text-[#f5c542] px-3 py-0.5 rounded-full border border-[#8a652a] bg-[#24170e] inline-block font-bold">
              Atendimento Sem Filas
            </span>
            <h2
              id="cta-heading"
              className="font-serif-vintage text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-wide"
            >
              Pronto para Garantir Seu Horário na Bancada?
            </h2>
            <p className="text-xs sm:text-sm text-[#d6c7b8] max-w-lg mx-auto leading-relaxed">
              Escolha seu serviço, selecione o dia e garanta sua cadeira em 30 segundos com confirmação no WhatsApp.
            </p>
          </div>

          {/* Botões de Ação Compactos */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <a
              href="#agendar"
              className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#f5c542] to-[#d4af37] text-[#0d0d0e] font-oswald uppercase tracking-wider text-sm font-black flex items-center justify-center gap-2 shadow-lg shadow-[#d4af37]/20 hover:brightness-110 transition-all active:scale-95"
            >
              <Calendar className="w-4 h-4 text-[#0d0d0e]" />
              <span>Agendar Minha Cadeira</span>
              <ArrowRight className="w-4 h-4 text-[#0d0d0e]" />
            </a>

            <a
              href={`https://wa.me/55${rawPhone}?text=Ol%C3%A1%2C%20gostaria%20de%20tirar%20uma%20d%C3%BAvida%20sobre%20o%20atendimento.`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-5 py-3 rounded-xl border border-[#4a3625] bg-[#16120e] text-[#f5ede0] hover:border-[#25D366] hover:text-[#25D366] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>WhatsApp: {displayPhone}</span>
            </a>
          </div>
        </RevealOnScroll>
      </section>

      {/* RODAPÉ COMPACTO */}
      <footer className="border-t border-[#2d2015] bg-[#0a0807] text-[#a89785] text-xs pt-10 pb-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
            {/* Coluna 1: Informações da Barbearia */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <BarberEmblem size={32} />
                <span className="font-condensed text-lg font-bold uppercase tracking-wider text-white">
                  Barbearia Guga
                </span>
              </div>
              <p className="text-[11px] text-[#8f7e71] leading-relaxed">
                Tradição, toalha quente e atendimento estritamente com hora marcada.
              </p>
              <div className="space-y-1 text-[11px] text-[#c4b5a5]">
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                  <span>{BARBER_ADDRESS}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                  <span>Terça a Sábado · 09:00 às 20:00</span>
                </p>
              </div>
            </div>

            {/* Coluna 2: Serviços */}
            <div className="space-y-2.5">
              <h4 className="font-oswald text-xs font-bold uppercase tracking-wider text-white">
                Serviços da Bancada
              </h4>
              <ul className="space-y-1.5 text-[11px]">
                <li>
                  <a href="#servicos" className="hover:text-[#f5c542] transition-colors">
                    Corte Tradicional / Degradê (R$ 45)
                  </a>
                </li>
                <li>
                  <a href="#servicos" className="hover:text-[#f5c542] transition-colors">
                    Barba Terapia Premium (R$ 35)
                  </a>
                </li>
                <li>
                  <a href="#servicos" className="hover:text-[#f5c542] transition-colors">
                    Combo Cabelo + Barba (R$ 75)
                  </a>
                </li>
                <li>
                  <a href="#servicos" className="hover:text-[#f5c542] transition-colors">
                    Pezinho na Navalha (R$ 20)
                  </a>
                </li>
              </ul>
            </div>

            {/* Coluna 3: Links Úteis & Barbeiro */}
            <div className="space-y-2.5">
              <h4 className="font-oswald text-xs font-bold uppercase tracking-wider text-white">
                Atalhos
              </h4>
              <ul className="space-y-1.5 text-[11px]">
                <li>
                  <a href="#como-funciona" className="hover:text-[#f5c542] transition-colors">
                    Como Funciona o Agendamento
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[#f5c542] transition-colors">
                    Perguntas Frequentes
                  </a>
                </li>
                <li>
                  <a href="#feedback" className="hover:text-[#f5c542] transition-colors">
                    Deixar Avaliação ou Sugestão
                  </a>
                </li>
                <li className="pt-1">
                  <Link
                    href="/admin/login"
                    className="text-[#f5c542] hover:underline font-bold flex items-center gap-1"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Área Administrativa do Barbeiro
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Linha de Direitos & Créditos Discretos */}
          <div className="pt-6 border-t border-[#20150d] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#6d5b4d]">
            <p>© {currentYear} Barbearia Guga · Todos os direitos reservados.</p>
            <div className="flex items-center gap-4">
              <Link href="/privacidade" className="hover:text-[#d4af37] transition-colors">
                Privacidade (LGPD)
              </Link>
              <span>•</span>
              <a
                href="https://github.com/Davidds5"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#d4af37] transition-colors"
              >
                Desenvolvido por David Silva
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
export default CTAFooter;
