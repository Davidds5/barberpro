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
  Scissors,
  ExternalLink,
} from "lucide-react";
import BarberEmblem from "@/components/BarberEmblem";
import { GithubIcon, LinkedinIcon } from "./SocialIcons";
import { RevealOnScroll } from "./RevealOnScroll";

const BARBER_PHONE = process.env.NEXT_PUBLIC_BARBER_PHONE || "(11) 99999-8888";
const BARBER_ADDRESS =
  process.env.NEXT_PUBLIC_BARBER_ADDRESS || "Av. Principal, 1000 - Centro, São Paulo";

export function CTAFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <>
      {/* SEÇÃO CTA FINAL */}
      <section
        id="cta-final"
        aria-labelledby="cta-heading"
        className="py-24 px-4 sm:px-6 relative overflow-hidden bg-gradient-to-b from-[#0b0a08] to-[#120e0b]"
      >
        {/* Glow Dourado de Fundo */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 100%, rgba(212,175,55,0.15) 0%, transparent 70%)",
          }}
        />

        <RevealOnScroll
          direction="scale"
          delay={60}
          className="relative z-10 max-w-3xl mx-auto text-center space-y-8"
        >
          {/* Emblema Decorativo */}
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-2xl bg-[#24170e] border-2 border-[#8a652a] flex items-center justify-center shadow-xl shadow-black/80">
              <BarberEmblem size={44} />
            </div>
          </div>

          <div className="space-y-3">
            <span className="text-xs font-oswald uppercase tracking-widest text-[#f5c542] px-3.5 py-1 rounded-full border border-[#8a652a] bg-[#24170e] inline-block font-bold">
              Cadeira Aberta · Atendimento Sem Filas
            </span>
            <h2
              id="cta-heading"
              className="font-serif-vintage text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-wide"
            >
              Pronto para Elevar Seu Visual ao Padrão Ouro?
            </h2>
            <p className="text-sm sm:text-base text-[#d6c7b8] max-w-xl mx-auto leading-relaxed">
              Não perca tempo esperando em barbearias lotadas. Escolha seu serviço, garanta seu horário e seja atendido no minuto marcado.
            </p>
          </div>

          {/* Botões de Ação */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#agendar"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#f5c542] to-[#d4af37] text-[#0d0d0e] font-oswald uppercase tracking-wider text-base font-black flex items-center justify-center gap-2.5 shadow-[0_10px_30px_rgba(212,175,55,0.25)] hover:brightness-110 transition-all active:scale-95"
            >
              <Calendar className="w-5 h-5 text-[#0d0d0e]" />
              <span>Agendar Minha Cadeira Agora</span>
              <ArrowRight className="w-4 h-4 text-[#0d0d0e]" />
            </a>

            <a
              href={`https://wa.me/55${BARBER_PHONE.replace(/\D/g, "")}?text=Ol%C3%A1%2C%20gostaria%20de%20tirar%20uma%20d%C3%BAvida%20sobre%20o%20atendimento.`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-4 rounded-xl border border-[#4a3625] bg-[#16120e] text-[#f5ede0] hover:border-[#25D366] hover:text-[#25D366] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>Falar no WhatsApp: {BARBER_PHONE}</span>
            </a>
          </div>
        </RevealOnScroll>
      </section>

      {/* RODAPÉ PRINCIPAL COMPLETO */}
      <footer className="border-t border-[#36271a] bg-[#0a0807] text-[#a89785] text-xs pt-16 pb-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
            {/* Coluna 1: Sobre a Barbearia */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <BarberEmblem size={40} />
                <div>
                  <h3 className="font-condensed text-xl font-bold uppercase tracking-wider text-white leading-none">
                    Barbearia Guga
                  </h3>
                  <span className="text-[10px] text-[#f5c542] font-serif-vintage italic">
                    Cortes & Barba Clássica
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#a3968a] leading-relaxed">
                Tradição, toalha quente e acabamento milimétrico com atendimento estritamente com hora marcada.
              </p>
              <div className="space-y-1.5 text-xs text-[#d6c7b8]">
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                  <span>{BARBER_ADDRESS}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                  <span>Terça a Sábado · 09:00 às 20:00</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
                  <span>{BARBER_PHONE}</span>
                </p>
              </div>
            </div>

            {/* Coluna 2: Serviços */}
            <div className="space-y-3">
              <h4 className="font-oswald text-xs font-bold uppercase tracking-wider text-white">
                Serviços da Bancada
              </h4>
              <ul className="space-y-2">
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
                    Acabamento & Pezinho na Navalha (R$ 20)
                  </a>
                </li>
              </ul>
            </div>

            {/* Coluna 3: Links Rápidos */}
            <div className="space-y-3">
              <h4 className="font-oswald text-xs font-bold uppercase tracking-wider text-white">
                Navegação Rápida
              </h4>
              <ul className="space-y-2">
                <li>
                  <a href="#como-funciona" className="hover:text-[#f5c542] transition-colors">
                    Como Funciona o Agendamento
                  </a>
                </li>
                <li>
                  <a href="#diferenciais" className="hover:text-[#f5c542] transition-colors">
                    Diferenciais & Biossegurança
                  </a>
                </li>
                <li>
                  <a href="#sobre-o-projeto" className="hover:text-[#f5c542] transition-colors">
                    Arquitetura do Projeto
                  </a>
                </li>
                <li>
                  <a href="#depoimentos" className="hover:text-[#f5c542] transition-colors">
                    Depoimentos de Clientes
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[#f5c542] transition-colors">
                    Perguntas Frequentes (FAQ)
                  </a>
                </li>
                <li>
                  <Link href="/admin/login" className="text-[#f5c542] hover:underline font-bold flex items-center gap-1 mt-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Área Administrativa do Barbeiro
                  </Link>
                </li>
              </ul>
            </div>

            {/* Coluna 4: Engenharia & Portfólio David Silva */}
            <div className="space-y-3">
              <h4 className="font-oswald text-xs font-bold uppercase tracking-wider text-white">
                Engenharia de Software
              </h4>
              <p className="text-xs text-[#a3968a] leading-relaxed">
                Desenvolvido por <strong className="text-white">David Silva</strong> como solução de alta performance em Next.js 16, TypeScript e Prisma.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href="https://github.com/Davidds5"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-[#18120d] border border-[#36271a] text-white hover:border-[#d4af37] hover:text-[#d4af37] transition-colors"
                  aria-label="GitHub de David Silva"
                >
                  <GithubIcon size={16} />
                </a>
                <a
                  href="https://www.linkedin.com/in/david-silva-17b2882bb"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-[#18120d] border border-[#36271a] text-[#60a5fa] hover:border-[#0077B5] transition-colors"
                  aria-label="LinkedIn de David Silva"
                >
                  <LinkedinIcon size={16} />
                </a>
              </div>
            </div>
          </div>

          {/* Barra Inferior com Direitos e Links Legais */}
          <div className="pt-8 border-t border-[#24170e] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#78695d]">
            <p>
              © {currentYear} Barbearia Guga — Todos os direitos reservados.
            </p>
            <div className="flex items-center gap-6">
              <Link href="/privacidade" className="hover:text-[#f5c542] transition-colors">
                Privacidade & Proteção de Dados (LGPD)
              </Link>
              <span className="text-[#4a3625]">|</span>
              <a
                href="https://github.com/Davidds5"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Desenvolvido com excelência por David Silva
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
export default CTAFooter;
